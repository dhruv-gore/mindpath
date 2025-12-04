/**
 * Education Article Screen
 * 
 * Display educational content about mental health services and self-help
 */

import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/card';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Article content (in production, this would come from a CMS or database)
const ARTICLES: Record<string, { title: string; content: ArticleSection[] }> = {
  'mental-health-care-plan': {
    title: 'Getting a Mental Health Care Plan',
    content: [
      {
        type: 'intro',
        text: "A Mental Health Care Plan (MHCP) is a plan created by your GP that gives you access to Medicare-rebated sessions with a psychologist or other mental health professional. Here's everything you need to know.",
      },
      {
        type: 'heading',
        text: 'What is a Mental Health Care Plan?',
      },
      {
        type: 'paragraph',
        text: "An MHCP is a document that outlines your mental health needs and the treatment approach recommended by your GP. It allows you to claim Medicare rebates for up to 10 individual and 10 group therapy sessions per calendar year.",
      },
      {
        type: 'heading',
        text: 'How to Get One',
      },
      {
        type: 'list',
        items: [
          'Book a longer appointment with your GP (ask for a double appointment)',
          'Tell the receptionist you want to discuss mental health',
          'Be honest with your GP about how you\'re feeling',
          'Your GP will ask you some questions and may have you fill out a questionnaire',
          'If appropriate, they\'ll create your MHCP',
          'Ask for a referral to a psychologist or mental health professional',
        ],
      },
      {
        type: 'heading',
        text: 'What to Expect at the Appointment',
      },
      {
        type: 'paragraph',
        text: "Your GP will ask about your symptoms, how long you've been experiencing them, and how they're affecting your daily life. They may use standardized questionnaires like the K10 or DASS-21. This helps them understand your situation and create an appropriate plan.",
      },
      {
        type: 'tip',
        text: "It's okay to bring notes! Writing down your symptoms and concerns beforehand can help you remember everything you want to discuss.",
      },
      {
        type: 'heading',
        text: 'Medicare Rebates',
      },
      {
        type: 'paragraph',
        text: "With an MHCP, Medicare will rebate a portion of your psychology fees. The rebate is currently around $93 per session. Some psychologists bulk bill (meaning no out-of-pocket cost), while others charge a gap fee.",
      },
      {
        type: 'heading',
        text: 'Finding a Psychologist',
      },
      {
        type: 'paragraph',
        text: "Once you have your MHCP and referral, you'll need to find a psychologist. You can use our Resource Finder, ask your GP for recommendations, or search the Australian Psychological Society's 'Find a Psychologist' service.",
      },
      {
        type: 'tip',
        text: "Wait times for psychologists can be long. If you're struggling, ask about telehealth options or look for newly graduated psychologists who may have shorter wait times.",
      },
    ],
  },
  'psychologist-vs-psychiatrist': {
    title: 'Psychologist vs Psychiatrist',
    content: [
      {
        type: 'intro',
        text: "Understanding the difference between mental health professionals can help you get the right care. Here's a breakdown of psychologists and psychiatrists.",
      },
      {
        type: 'heading',
        text: 'Psychologists',
      },
      {
        type: 'list',
        items: [
          'Have a degree in psychology (minimum 6 years of training)',
          'Cannot prescribe medication',
          'Provide talk therapy and psychological treatments',
          'Often specialize in specific therapies like CBT, DBT, or EMDR',
          'Can be accessed through a Mental Health Care Plan',
        ],
      },
      {
        type: 'heading',
        text: 'Psychiatrists',
      },
      {
        type: 'list',
        items: [
          'Are medical doctors with specialist training in mental health',
          'Can prescribe and manage medication',
          'Can provide diagnosis of mental health conditions',
          'Often work alongside psychologists',
          'Require a GP referral (covered by Medicare)',
        ],
      },
      {
        type: 'heading',
        text: 'When to See a Psychiatrist',
      },
      {
        type: 'paragraph',
        text: "You might be referred to a psychiatrist if your GP thinks medication could help, if your symptoms are severe, if you need a formal diagnosis, or if therapy alone isn't providing enough relief.",
      },
      {
        type: 'tip',
        text: "Many people see both a psychologist and a psychiatrist. The psychiatrist manages medication while the psychologist provides ongoing therapy.",
      },
    ],
  },
  'grounding-techniques': {
    title: '5-4-3-2-1 Grounding Technique',
    content: [
      {
        type: 'intro',
        text: "The 5-4-3-2-1 technique is a grounding exercise that helps bring you back to the present moment during anxiety, panic, or distressing thoughts. It uses your five senses to anchor you in the here and now.",
      },
      {
        type: 'heading',
        text: 'How It Works',
      },
      {
        type: 'paragraph',
        text: "When you're feeling overwhelmed, your mind can spiral into worries about the future or regrets about the past. This technique interrupts that spiral by focusing your attention on what you can perceive right now.",
      },
      {
        type: 'heading',
        text: 'The Steps',
      },
      {
        type: 'numbered',
        items: [
          '5 things you can SEE - Look around and name 5 things you can see',
          '4 things you can TOUCH - Notice 4 things you can feel (the chair, your clothes, the ground)',
          '3 things you can HEAR - Listen for 3 sounds around you',
          '2 things you can SMELL - Identify 2 things you can smell',
          '1 thing you can TASTE - Notice 1 thing you can taste',
        ],
      },
      {
        type: 'tip',
        text: "Take your time with each step. Really focus on the details. What color is that thing you see? What texture is that thing you're touching?",
      },
      {
        type: 'heading',
        text: 'When to Use It',
      },
      {
        type: 'list',
        items: [
          'During a panic attack',
          'When you notice anxious thoughts spiraling',
          'Before a stressful situation',
          'When you feel disconnected or dissociated',
          'Anytime you need to calm down quickly',
        ],
      },
    ],
  },
  'breathing-exercises': {
    title: 'Breathing Exercises for Anxiety',
    content: [
      {
        type: 'intro',
        text: "Deep breathing activates your body's relaxation response. When you're anxious, your breathing becomes shallow and rapid. Slowing it down sends signals to your brain that you're safe.",
      },
      {
        type: 'heading',
        text: 'Box Breathing (4-4-4-4)',
      },
      {
        type: 'numbered',
        items: [
          'Breathe in for 4 seconds',
          'Hold your breath for 4 seconds',
          'Breathe out for 4 seconds',
          'Hold empty for 4 seconds',
          'Repeat 4 times',
        ],
      },
      {
        type: 'tip',
        text: "Box breathing is used by Navy SEALs to stay calm under pressure. If 4 seconds feels too long, start with 3 seconds and work your way up.",
      },
      {
        type: 'heading',
        text: '4-7-8 Breathing',
      },
      {
        type: 'numbered',
        items: [
          'Breathe in through your nose for 4 seconds',
          'Hold your breath for 7 seconds',
          'Exhale slowly through your mouth for 8 seconds',
          'Repeat 3-4 times',
        ],
      },
      {
        type: 'paragraph',
        text: "This technique is particularly good for falling asleep or calming down before a stressful event.",
      },
      {
        type: 'heading',
        text: 'Diaphragmatic (Belly) Breathing',
      },
      {
        type: 'paragraph',
        text: "Place one hand on your chest and one on your belly. Breathe in slowly through your nose, letting your belly rise while your chest stays still. Exhale slowly through your mouth. This engages your diaphragm and promotes deeper, calmer breathing.",
      },
    ],
  },
  'service-types-overview': {
    title: 'Understanding Mental Health Professionals',
    content: [
      {
        type: 'intro',
        text: "Navigating the mental health system can be confusing. There are many different types of professionals, each with their own training and expertise. Here's a guide to help you understand who does what.",
      },
      {
        type: 'heading',
        text: 'General Practitioners (GPs)',
      },
      {
        type: 'paragraph',
        text: "Your GP is often the first point of contact for mental health concerns. They can assess your symptoms, provide initial treatment, prescribe medications, and create a Mental Health Care Plan to refer you to a psychologist.",
      },
      {
        type: 'heading',
        text: 'Psychologists',
      },
      {
        type: 'paragraph',
        text: "Psychologists have extensive university training (minimum 6 years) in understanding human behavior and mental processes. They provide 'talk therapy' using evidence-based approaches like Cognitive Behavioral Therapy (CBT), but cannot prescribe medication.",
      },
      {
        type: 'heading',
        text: 'Psychiatrists',
      },
      {
        type: 'paragraph',
        text: "Psychiatrists are medical doctors who specialize in mental health. They can diagnose mental health conditions, prescribe and manage medication, and sometimes provide therapy. They typically see people with more complex or severe conditions.",
      },
      {
        type: 'heading',
        text: 'Counsellors & Psychotherapists',
      },
      {
        type: 'paragraph',
        text: "Counsellors provide supportive therapy for life challenges, relationships, and emotional difficulties. Their training varies widely, so it's worth checking their qualifications. They generally cannot diagnose conditions or prescribe medication.",
      },
      {
        type: 'tip',
        text: "Start with your GP—they can help you figure out which professional is right for your needs and create a Mental Health Care Plan for Medicare rebates.",
      },
    ],
  },
  'what-is-headspace': {
    title: 'What is Headspace?',
    content: [
      {
        type: 'intro',
        text: "Headspace is Australia's National Youth Mental Health Foundation, providing free or low-cost mental health services to young people aged 12-25.",
      },
      {
        type: 'heading',
        text: 'Services Offered',
      },
      {
        type: 'list',
        items: [
          'Mental health support and counseling',
          'Physical health services',
          'Alcohol and drug services',
          'Work and study support',
          'Online and phone counseling (eheadspace)',
        ],
      },
      {
        type: 'heading',
        text: 'How to Access Headspace',
      },
      {
        type: 'numbered',
        items: [
          "You don't need a referral—just contact your local centre",
          'Call or drop in to make an appointment',
          'Bring your Medicare card if you have one',
          "First appointment is usually an intake assessment",
        ],
      },
      {
        type: 'heading',
        text: 'Cost',
      },
      {
        type: 'paragraph',
        text: "Most services are free or low-cost. If you have a Medicare card, many services are bulk-billed (no out-of-pocket cost). Even without Medicare, they can often help you access free support.",
      },
      {
        type: 'tip',
        text: "Can't get to a centre? eheadspace offers free online and phone support 7 days a week. Visit eheadspace.org.au or call 1800 650 890.",
      },
    ],
  },
  'first-gp-appointment': {
    title: 'Your First GP Appointment',
    content: [
      {
        type: 'intro',
        text: "Talking to your doctor about mental health can feel daunting. Here's what to expect and how to prepare for a productive first appointment.",
      },
      {
        type: 'heading',
        text: 'Before Your Appointment',
      },
      {
        type: 'list',
        items: [
          'Book a longer appointment (ask for 20-30 minutes)',
          'Write down your symptoms and concerns',
          'Note how long you\'ve been feeling this way',
          'List any medications or substances you use',
          'Think about what you want from the appointment',
        ],
      },
      {
        type: 'heading',
        text: 'What the GP Will Ask',
      },
      {
        type: 'paragraph',
        text: "Your GP will ask about your symptoms, how long you've had them, how they affect your daily life, and your medical history. They may use standardized questionnaires like the K10 or DASS-21. Be as honest as you can—there's no wrong answer.",
      },
      {
        type: 'heading',
        text: 'What Might Happen Next',
      },
      {
        type: 'list',
        items: [
          'A Mental Health Care Plan for psychology referral',
          'Medication prescription if appropriate',
          'Blood tests to rule out physical causes',
          'Referral to a psychiatrist for complex cases',
          'Information about support services',
        ],
      },
      {
        type: 'tip',
        text: "You can bring a support person with you. If you're nervous, it's okay to hand your GP a note explaining how you feel instead of saying it out loud.",
      },
    ],
  },
  'telehealth-options': {
    title: 'Telehealth: Getting Help From Home',
    content: [
      {
        type: 'intro',
        text: "Telehealth allows you to access mental health support through video or phone appointments from anywhere. It's a great option if you can't get to appointments in person.",
      },
      {
        type: 'heading',
        text: 'Benefits of Telehealth',
      },
      {
        type: 'list',
        items: [
          'No travel required—access from home',
          'Easier to fit into busy schedules',
          'Great for rural/remote areas with limited services',
          'Can feel less intimidating than in-person',
          'Same Medicare rebates apply',
        ],
      },
      {
        type: 'heading',
        text: 'How to Access',
      },
      {
        type: 'paragraph',
        text: "Most psychologists and GPs now offer telehealth. When booking, simply ask if telehealth is available. You'll need a device with a camera (phone, tablet, or computer) and a stable internet connection.",
      },
      {
        type: 'heading',
        text: 'Tips for Telehealth',
      },
      {
        type: 'list',
        items: [
          'Find a quiet, private space',
          'Test your technology beforehand',
          'Have good lighting so your face is visible',
          'Have tissues and water nearby',
          'Treat it like an in-person appointment',
        ],
      },
      {
        type: 'tip',
        text: "If video feels too confronting, ask about phone-only appointments. Many providers offer this option.",
      },
    ],
  },
  'medicare-rebates': {
    title: 'Understanding Medicare Rebates',
    content: [
      {
        type: 'intro',
        text: "Medicare provides rebates for mental health services, making professional support more affordable. Here's how it works and what you can expect to pay.",
      },
      {
        type: 'heading',
        text: 'What Medicare Covers',
      },
      {
        type: 'paragraph',
        text: "With a Mental Health Care Plan from your GP, Medicare rebates up to 10 individual psychology sessions and 10 group therapy sessions per calendar year. GP appointments for mental health are also covered.",
      },
      {
        type: 'heading',
        text: 'Rebate Amounts (2024)',
      },
      {
        type: 'list',
        items: [
          'Clinical Psychologist: ~$137 per session',
          'Registered Psychologist: ~$93 per session',
          'GP Mental Health appointment: ~$40-80',
          'Psychiatrist: ~$190 per session',
        ],
      },
      {
        type: 'heading',
        text: 'Understanding Gap Fees',
      },
      {
        type: 'paragraph',
        text: "The 'gap' is the difference between what the psychologist charges and the Medicare rebate. For example, if a psychologist charges $220 and Medicare rebates $137, your gap is $83. Some providers bulk-bill, meaning no gap.",
      },
      {
        type: 'tip',
        text: "Always ask about fees upfront. Ask: 'What is your session fee?' and 'Do you bulk-bill?' Many providers offer reduced fees for healthcare card holders.",
      },
    ],
  },
  'bulk-billing': {
    title: 'Finding Bulk Billing Services',
    content: [
      {
        type: 'intro',
        text: "Bulk billing means the provider charges Medicare directly and you pay nothing out-of-pocket. Here's how to find bulk-billing mental health services.",
      },
      {
        type: 'heading',
        text: 'Services That Often Bulk Bill',
      },
      {
        type: 'list',
        items: [
          'Headspace centres (for 12-25 year olds)',
          'Community health centres',
          'Some GP clinics',
          'University psychology clinics',
          'Hospital outpatient services',
        ],
      },
      {
        type: 'heading',
        text: 'How to Find Bulk Billing Providers',
      },
      {
        type: 'numbered',
        items: [
          'Ask your GP for recommendations',
          'Call clinics and ask directly about fees',
          'Search HealthDirect or the APS Find a Psychologist',
          'Check community health centre websites',
          'Ask about sliding scale fees based on income',
        ],
      },
      {
        type: 'heading',
        text: 'Other Low-Cost Options',
      },
      {
        type: 'list',
        items: [
          'Psychology interns (supervised by qualified psychologists)',
          'Online therapy platforms with lower fees',
          'Group therapy programs',
          'Charity-run counseling services',
        ],
      },
      {
        type: 'tip',
        text: "If you have a Health Care Card or Pension Card, mention this when calling. Many providers offer reduced fees for card holders.",
      },
    ],
  },
  'private-health': {
    title: 'Private Health Insurance & Mental Health',
    content: [
      {
        type: 'intro',
        text: "Private health insurance can help cover mental health costs, but coverage varies widely. Here's what you need to know about claiming for mental health services.",
      },
      {
        type: 'heading',
        text: 'What Private Health Typically Covers',
      },
      {
        type: 'list',
        items: [
          'Hospital admission for mental health (Hospital cover)',
          'Psychology sessions (Extras cover)',
          'Psychiatrist appointments (sometimes)',
          'Some group programs and day programs',
        ],
      },
      {
        type: 'heading',
        text: 'Important Considerations',
      },
      {
        type: 'paragraph',
        text: "Most mental health treatments (like seeing a psychologist) fall under 'Extras' cover, not hospital cover. Check your policy for annual limits, waiting periods, and which providers are covered.",
      },
      {
        type: 'heading',
        text: 'Questions to Ask Your Insurer',
      },
      {
        type: 'list',
        items: [
          'What mental health services are covered?',
          'What is my annual limit for psychology?',
          'Is there a waiting period for mental health?',
          'Can I use Medicare AND private health together?',
        ],
      },
      {
        type: 'tip',
        text: "You can often claim on both Medicare and private health for the same service. For example, claim the Medicare rebate first, then claim the remaining gap from your private health extras.",
      },
    ],
  },
  'sleep-hygiene': {
    title: 'Better Sleep for Better Mental Health',
    content: [
      {
        type: 'intro',
        text: "Sleep and mental health are deeply connected. Poor sleep can worsen anxiety and depression, while good sleep habits can significantly improve your mental wellbeing.",
      },
      {
        type: 'heading',
        text: 'Sleep Hygiene Basics',
      },
      {
        type: 'list',
        items: [
          'Go to bed and wake up at consistent times',
          'Create a cool, dark, quiet bedroom',
          'Avoid screens for 1 hour before bed',
          'Limit caffeine after 2pm',
          'Avoid alcohol close to bedtime',
          'Get sunlight exposure during the day',
        ],
      },
      {
        type: 'heading',
        text: 'Creating a Wind-Down Routine',
      },
      {
        type: 'paragraph',
        text: "A consistent bedtime routine signals to your brain that it's time to sleep. This might include dimming lights, having a warm shower, reading, or doing relaxation exercises.",
      },
      {
        type: 'heading',
        text: "When You Can't Sleep",
      },
      {
        type: 'list',
        items: [
          "If you're not asleep after 20 minutes, get up",
          'Do something calm in dim light (not screens)',
          'Return to bed only when sleepy',
          "Don't watch the clock—turn it away",
        ],
      },
      {
        type: 'tip',
        text: "Racing thoughts keeping you awake? Keep a notepad by your bed to 'brain dump' worries, then practice a breathing exercise.",
      },
    ],
  },
  'cbt-basics': {
    title: 'Introduction to CBT',
    content: [
      {
        type: 'intro',
        text: "Cognitive Behavioral Therapy (CBT) is one of the most effective, evidence-based treatments for anxiety and depression. Here's a beginner's guide to understanding how it works.",
      },
      {
        type: 'heading',
        text: 'The CBT Model',
      },
      {
        type: 'paragraph',
        text: "CBT is based on the idea that our thoughts, feelings, and behaviors are all connected. By changing unhelpful thinking patterns, we can change how we feel and behave.",
      },
      {
        type: 'heading',
        text: 'Common Thinking Traps',
      },
      {
        type: 'list',
        items: [
          'All-or-nothing thinking ("I always fail")',
          'Catastrophizing ("This will be a disaster")',
          'Mind reading ("They think I\'m stupid")',
          'Fortune telling ("I\'ll never get better")',
          'Discounting positives ("That doesn\'t count")',
        ],
      },
      {
        type: 'heading',
        text: 'How CBT Works',
      },
      {
        type: 'numbered',
        items: [
          'Identify the situation that triggered distress',
          'Notice your automatic thoughts',
          'Recognize the thinking trap',
          'Challenge the thought with evidence',
          'Replace with a more balanced thought',
        ],
      },
      {
        type: 'tip',
        text: "CBT is typically done with a psychologist over 6-12 sessions. But you can start practicing by simply noticing when you have negative automatic thoughts and asking yourself: 'Is there another way to look at this?'",
      },
    ],
  },
};

interface ArticleSection {
  type: 'intro' | 'heading' | 'paragraph' | 'list' | 'numbered' | 'tip';
  text?: string;
  items?: string[];
}

export default function EducationArticleScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const article = ARTICLES[id || ''];

  if (!article) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Ionicons name="document-text-outline" size={64} color={colors.textMuted} />
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            Article Not Found
          </Text>
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>
            This article doesn't exist or has been removed.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: '',
          headerShown: true,
          headerTransparent: true,
          headerLeft: () => (
            <Pressable 
              onPress={() => router.back()}
              style={({ pressed }) => [
                styles.backButton,
                { backgroundColor: colors.backgroundSecondary },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Ionicons name="arrow-back" size={20} color={colors.text} />
            </Pressable>
          ),
        }} 
      />
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
        <ScrollView 
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + 60 } // Add safe area inset + header height
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.title, { color: colors.text }]}>
            {article.title}
          </Text>

          {article.content.map((section, index) => (
            <View key={index}>
              {section.type === 'intro' && (
                <Text style={[styles.intro, { color: colors.textSecondary }]}>
                  {section.text}
                </Text>
              )}

              {section.type === 'heading' && (
                <Text style={[styles.heading, { color: colors.text }]}>
                  {section.text}
                </Text>
              )}

              {section.type === 'paragraph' && (
                <Text style={[styles.paragraph, { color: colors.text }]}>
                  {section.text}
                </Text>
              )}

              {section.type === 'list' && section.items && (
                <View style={styles.list}>
                  {section.items.map((item, i) => (
                    <View key={i} style={styles.listItem}>
                      <View style={[styles.bullet, { backgroundColor: colors.primary }]} />
                      <Text style={[styles.listText, { color: colors.text }]}>
                        {item}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {section.type === 'numbered' && section.items && (
                <View style={styles.list}>
                  {section.items.map((item, i) => (
                    <View key={i} style={styles.listItem}>
                      <View style={[styles.number, { backgroundColor: colors.primaryLight }]}>
                        <Text style={[styles.numberText, { color: colors.primary }]}>
                          {i + 1}
                        </Text>
                      </View>
                      <Text style={[styles.listText, { color: colors.text }]}>
                        {item}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {section.type === 'tip' && (
                <Card style={[styles.tipCard, { backgroundColor: colors.primaryLight }]}>
                  <View style={styles.tipContent}>
                    <Ionicons name="bulb" size={20} color={colors.primary} />
                    <Text style={[styles.tipText, { color: colors.text }]}>
                      {section.text}
                    </Text>
                  </View>
                </Card>
              )}
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingTop: Spacing['3xl'], // Extra padding for transparent header
    paddingBottom: Spacing['3xl'],
  },
  title: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.lg,
    lineHeight: Typography.sizes['2xl'] * Typography.lineHeights.tight,
  },
  intro: {
    fontSize: Typography.sizes.md,
    lineHeight: Typography.sizes.md * Typography.lineHeights.relaxed,
    marginBottom: Spacing.xl,
  },
  heading: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    marginTop: Spacing.xl,
    marginBottom: Spacing.base,
  },
  paragraph: {
    fontSize: Typography.sizes.base,
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
    marginBottom: Spacing.base,
  },
  list: {
    marginBottom: Spacing.base,
    gap: Spacing.sm,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.base,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
  },
  number: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.bold,
  },
  listText: {
    flex: 1,
    fontSize: Typography.sizes.base,
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
  },
  tipCard: {
    marginVertical: Spacing.base,
    padding: Spacing.base,
  },
  tipContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.base,
  },
  tipText: {
    flex: 1,
    fontSize: Typography.sizes.sm,
    lineHeight: Typography.sizes.sm * Typography.lineHeights.relaxed,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  errorTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.semibold,
    marginTop: Spacing.lg,
  },
  errorText: {
    fontSize: Typography.sizes.base,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
});

