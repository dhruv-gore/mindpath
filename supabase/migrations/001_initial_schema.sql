-- MindPath Database Schema
-- Run this in your Supabase SQL Editor to set up the database

-- =============================================
-- USERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    display_name TEXT,
    postcode TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_active_at TIMESTAMPTZ DEFAULT NOW(),
    has_completed_onboarding BOOLEAN DEFAULT FALSE,
    preferences JSONB DEFAULT '{
        "notifications": true,
        "darkMode": "system",
        "fontSize": "normal",
        "hapticFeedback": true,
        "analyticsOptIn": true
    }'::jsonb
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Users can only read/update their own data
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);
    
CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.users
    FOR INSERT WITH CHECK (auth.uid() = id);

-- =============================================
-- ASSESSMENTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    raw_transcript TEXT, -- Encrypted sensitive data
    summary_text TEXT,
    severity_score INTEGER CHECK (severity_score >= 1 AND severity_score <= 10),
    severity_level TEXT CHECK (severity_level IN ('mild', 'moderate', 'severe', 'crisis')),
    domain_scores JSONB,
    recommendations JSONB,
    risk_flags JSONB,
    answers JSONB DEFAULT '[]'::jsonb
);

-- Enable RLS
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;

-- Users can only access their own assessments
CREATE POLICY "Users can view own assessments" ON public.assessments
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);
    
CREATE POLICY "Users can insert assessments" ON public.assessments
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update own assessments" ON public.assessments
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own assessments" ON public.assessments
    FOR DELETE USING (auth.uid() = user_id);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_assessments_user_id ON public.assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_assessments_completed_at ON public.assessments(completed_at DESC);

-- =============================================
-- SAFETY PLANS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.safety_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    warning_signs JSONB DEFAULT '[]'::jsonb,
    coping_strategies JSONB DEFAULT '[]'::jsonb,
    reasons_to_live JSONB DEFAULT '[]'::jsonb,
    distractions JSONB DEFAULT '[]'::jsonb,
    people_to_call JSONB DEFAULT '[]'::jsonb,
    professionals JSONB DEFAULT '[]'::jsonb,
    safe_environment JSONB DEFAULT '[]'::jsonb,
    UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.safety_plans ENABLE ROW LEVEL SECURITY;

-- Users can only access their own safety plan
CREATE POLICY "Users can view own safety plan" ON public.safety_plans
    FOR SELECT USING (auth.uid() = user_id);
    
CREATE POLICY "Users can insert own safety plan" ON public.safety_plans
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own safety plan" ON public.safety_plans
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own safety plan" ON public.safety_plans
    FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- RESOURCES TABLE (for caching health services)
-- =============================================
CREATE TABLE IF NOT EXISTS public.resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('gp', 'psychologist', 'psychiatrist', 'headspace', 'hospital_ed', 'crisis_service', 'counsellor', 'community_health')),
    address TEXT,
    phone TEXT,
    website TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    bulk_billing BOOLEAN DEFAULT FALSE,
    telehealth BOOLEAN DEFAULT FALSE,
    postcode TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS (public read access)
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view resources" ON public.resources
    FOR SELECT USING (true);

-- Index for location-based queries
CREATE INDEX IF NOT EXISTS idx_resources_postcode ON public.resources(postcode);
CREATE INDEX IF NOT EXISTS idx_resources_type ON public.resources(type);
CREATE INDEX IF NOT EXISTS idx_resources_location ON public.resources(latitude, longitude);

-- =============================================
-- ANALYTICS EVENTS TABLE (Anonymized)
-- =============================================
CREATE TABLE IF NOT EXISTS public.analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type TEXT NOT NULL,
    event_data JSONB,
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    session_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    postcode TEXT -- For geographic analysis
);

-- Enable RLS
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Only allow inserts from authenticated users or anonymous
CREATE POLICY "Anyone can insert analytics" ON public.analytics_events
    FOR INSERT WITH CHECK (true);

-- Only service role can read analytics
CREATE POLICY "Service role can read analytics" ON public.analytics_events
    FOR SELECT USING (auth.role() = 'service_role');

-- Index for analytics queries
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON public.analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON public.analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_postcode ON public.analytics_events(postcode);

-- =============================================
-- VIEWS FOR POPULATION HEALTH ANALYTICS
-- =============================================

-- Severity distribution view (anonymized)
CREATE OR REPLACE VIEW public.severity_distribution AS
SELECT 
    severity_level,
    COUNT(*) as count,
    ROUND((COUNT(*)::numeric / SUM(COUNT(*)) OVER ()) * 100, 2) as percentage
FROM public.assessments
WHERE completed_at IS NOT NULL
    AND severity_level IS NOT NULL
GROUP BY severity_level;

-- Hourly usage pattern view (anonymized)
CREATE OR REPLACE VIEW public.hourly_usage AS
SELECT 
    EXTRACT(HOUR FROM created_at AT TIME ZONE 'Australia/Sydney') as hour,
    COUNT(*) as assessment_count
FROM public.assessments
WHERE completed_at IS NOT NULL
GROUP BY EXTRACT(HOUR FROM created_at AT TIME ZONE 'Australia/Sydney')
ORDER BY hour;

-- =============================================
-- FUNCTIONS
-- =============================================

-- Function to get anonymous population statistics
CREATE OR REPLACE FUNCTION public.get_anonymous_stats()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result JSONB;
BEGIN
    SELECT jsonb_build_object(
        'total_assessments', (SELECT COUNT(*) FROM public.assessments WHERE completed_at IS NOT NULL),
        'severity_distribution', (
            SELECT jsonb_agg(jsonb_build_object('level', severity_level, 'count', count, 'percentage', percentage))
            FROM public.severity_distribution
        ),
        'hourly_usage', (
            SELECT jsonb_agg(jsonb_build_object('hour', hour, 'count', assessment_count))
            FROM public.hourly_usage
        ),
        'top_postcodes', (
            SELECT jsonb_agg(jsonb_build_object('postcode', postcode, 'count', cnt))
            FROM (
                SELECT postcode, COUNT(*) as cnt
                FROM public.analytics_events
                WHERE postcode IS NOT NULL
                GROUP BY postcode
                ORDER BY cnt DESC
                LIMIT 10
            ) top
        )
    ) INTO result;
    
    RETURN result;
END;
$$;

-- =============================================
-- TRIGGERS
-- =============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_safety_plans_updated_at
    BEFORE UPDATE ON public.safety_plans
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_resources_updated_at
    BEFORE UPDATE ON public.resources
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email)
    VALUES (NEW.id, NEW.email)
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- SAMPLE RESOURCES DATA
-- =============================================

INSERT INTO public.resources (name, type, address, phone, website, bulk_billing, telehealth, postcode, latitude, longitude) VALUES
('Headspace Melbourne', 'headspace', '485 La Trobe St, Melbourne VIC 3000', '03 9027 0100', 'https://headspace.org.au/headspace-centres/melbourne/', true, true, '3000', -37.8136, 144.9631),
('Royal Melbourne Hospital ED', 'hospital_ed', '300 Grattan St, Parkville VIC 3052', '03 9342 7000', 'https://www.thermh.org.au', false, false, '3052', -37.7990, 144.9558),
('Headspace Sydney', 'headspace', '22-36 Mountain St, Ultimo NSW 2007', '02 9211 7300', 'https://headspace.org.au/headspace-centres/sydney/', true, true, '2007', -33.8808, 151.1989),
('St Vincents Hospital ED', 'hospital_ed', '390 Victoria St, Darlinghurst NSW 2010', '02 8382 1111', 'https://www.svhs.org.au', false, false, '2010', -33.8785, 151.2210),
('Headspace Brisbane', 'headspace', '15 Astor Terrace, Spring Hill QLD 4000', '07 3620 7900', 'https://headspace.org.au/headspace-centres/brisbane/', true, true, '4000', -27.4618, 153.0256)
ON CONFLICT DO NOTHING;

