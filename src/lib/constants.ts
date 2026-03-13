// Dummy data for SignSay prototype

export const currentUser = {
  id: "1",
  name: "Maria",
  fullName: "Maria Santos",
  role: "HEALTHCARE WORKER",
  avatar: null,
  memberSince: "September 2023",
  currentLevel: "Basic Greetings • Level 1",
  overallProgress: 75,
  lessonsCompleted: 12,
  daysActive: 5,
  streak: 12,
  isOnline: false,
};

export const learningModules = [
  {
    id: "alphabet",
    title: "The Alphabet",
    status: "completed",
    type: "required",
  },
  {
    id: "numbers",
    title: "Numbers 1-10",
    status: "completed",
    type: "required",
  },
  {
    id: "basic-verbs",
    title: "Basic Verbs",
    status: "completed",
    type: "optional",
  },
  {
    id: "greetings",
    title: "Greetings",
    status: "in-progress",
    currentLesson: 2,
    totalLessons: 5,
    type: "required",
  },
  {
    id: "market",
    title: "At the Market",
    status: "locked",
    type: "optional",
  },
  {
    id: "emotions",
    title: "Emotions",
    status: "locked",
    type: "required",
  },
];

type CertificationStatus = "earned" | "in-progress" | "locked";

export const certificationPaths = [
  {
    id: "basic-fsl",
    title: "Basic FSL",
    level: "Level 1",
    progress: 10,
    totalModules: 12,
    completedModules: 1,
  status: "in-progress" as CertificationStatus,
  },
  {
    id: "intermediate-fsl",
    title: "Intermediate FSL",
    level: "Level 2",
    progress: 0,
    totalModules: 12,
    completedModules: 0,
  status: "locked" as CertificationStatus,
    requirement: "Complete previous certification to unlock",
  },
  {
    id: "advanced-fsl",
    title: "Advanced FSL",
    level: "Level 3",
    progress: 0,
    totalModules: 15,
    completedModules: 0,
  status: "locked" as CertificationStatus,
    requirement: "Complete previous certification to unlock",
  },
];

export const continuelearningCourses = [
  {
    id: "family-home",
    category: "FAMILY & HOME",
    title: "Introduction to Family...",
    timeLeft: "5 mins left",
    image: "/images/family.jpg",
    isLocked: false,
  },
  {
    id: "workplace",
    category: "WORKPLACE",
    title: "Common Office Phrases",
    action: "Start Lesson",
    image: "/images/workplace.jpg",
    isLocked: true,
  },
  {
    id: "school",
    category: "SCHOOL",
    title: "Intro to School Phrases",
    action: "Start Lesson",
    image: "/images/school.jpg",
    isLocked: true,
  },
];

export const currentModule = {
  id: "greetings",
  title: "Module 4: Everyday Greetings",
  lesson: "Lesson 2 of 5",
  duration: "10 mins",
  certificateTitle: "Basic FSL Certificate",
  certificateProgress: 45,
};

export const missions = [
  {
    id: "doctors-consultation",
    title: "Doctor's Consultation",
    description: 'The doctor asks: "Where does it hurt?"',
    category: "Medical",
    status: "active" as const,
    isNew: true,
  },
  {
    id: "government-office",
    title: "At the Government Office",
    description: 'Clerk asks: "Do you have your ID?"',
    category: "Government",
    status: "in-progress" as const,
    progress: 45,
  },
  {
    id: "family-dinner",
    title: "Family Dinner",
    description: "Practice common dining phrases and requests.",
    category: "Education",
    status: "completed" as const,
  },
  {
    id: "asking-directions",
    title: "Asking Directions",
    description: "How to ask for location and understand directions.",
    category: "Education",
    status: "completed" as const,
  },
];

export const missionCategories = ["All", "Medical", "Government", "Education"];

export const liveSessions = [
  {
    id: "basic-conversation",
    title: "Basic Conversation",
    instructor: "Teacher Ana",
    level: "Beginner",
    participants: 24,
    endsIn: "10m",
    image: "/images/session1.jpg",
    isLive: true,
  },
  {
    id: "medical-terms",
    title: "Medical T...",
    instructor: "Dr. Mark",
    participants: 12,
    image: "/images/session2.jpg",
    isLive: true,
  },
];

export const mentors = [
  {
    id: "sarah-jenkins",
    name: "Sarah Jenkins",
    specialization: "Specializes in Healthcare FSL",
    tags: ["Medical", "Patient Care"],
    rating: 4.9,
    image: "/images/mentor1.jpg",
  },
  {
    id: "miguel-santos",
    name: "Miguel Santos",
    specialization: "Early Childhood Education",
    tags: ["Kids", "Storytelling"],
    rating: 4.8,
    image: "/images/mentor2.jpg",
  },
];

export const communityQuestions = [
  {
    id: "q1",
    author: "NurseJoy",
    authorRole: "Medical",
    time: "2 hours ago",
    title:
      'How do I sign "High Blood Pressure" politely to an elderly patient?',
    content:
      "I'm struggling with the facial expression part. I don't want to seem too aggressive when explaining the...",
    replies: 8,
    views: 24,
  },
];

export const forumQuestions = [
  {
    id: "fq1",
    author: "JustD",
    time: "45m",
    isMentor: true,
    title: 'Difference between "Hospital" and "Clinic"?',
    content:
      "I noticed some variations in handshapes for these two. Could you clarify the standard...",
  },
  {
    id: "fq2",
    author: "Sams",
    time: "2h ago",
    isMentor: false,
    title: "Correct facial grammar for Wh-questions",
    content:
      "Are eyebrows always furrowed or are there exceptions for rhetorical questions?",
  },
  {
    id: "fq3",
    author: "Learner123",
    authorRole: "Medical Interpreting Student",
    time: "2h ago",
    isMentor: true,
    title: 'Confused about facial expression for "Emergency"',
    content:
      "I am struggling with the proper facial expression when signing \"Emergency\" in a hospital context. Is it intense or neutral? I've seen both used and I want to make sure I'm conveying the urgency correctly without overdoing it.",
    views: 24,
    postedDate: "2h ago",
    hasVideo: true,
  },
];

export const currentLesson = {
  id: "hospital-greetings",
  title: "Hospital Greetings",
  lessonNumber: "Lesson 5 of 5",
  instructor: "Instructor: Maria",
  signTitle: "Hospital Check-up",
  signDescription: "Focus on your hand shape and facial expression.",
  videoDuration: "0:02",
  videoProgress: "0:05",
};

export const aiFeedback = {
  type: "pacing",
  title: "Pacing Suggestion",
  message: "Try moving a bit slower",
  detail: "Hold the final pose for 1 second.",
};

export const certificates = [
  {
    id: "fsl-level-1",
    title: "FSL Level 1 Foundation",
    completedDate: "Oct 12, 2023",
    status: "passed" as const,
  },
];

export const organizationClassrooms = [
  {
    id: "grade-5-fsl",
    name: "Grade 5 FSL",
    learners: 24,
    avgProgress: 85,
    students: [
      { id: "s1", name: "Josh Marohon", module: "Module 2: Complete" },
      { id: "s2", name: "Nicole Villanueva", module: "Module 3: In Progress" },
      { id: "s3", name: "Sophia Fabros", module: "Not Started" },
    ],
  },
  {
    id: "er-staff",
    name: "ER Staff - Batch A",
    learners: 12,
    avgProgress: 40,
  },
  {
    id: "community-outreach",
    name: "Community Outreach",
    learners: 45,
    avgProgress: 12,
  },
];

export const organizationStats = {
  overallCompletion: 78,
  weeklyChange: "+12%",
  curriculumAligned: true,
  atRiskLearners: [
    { id: "ar1", name: "Juan Dela Cruz", status: "Nudge" },
    { id: "ar2", name: "Maria Santos", status: "Nudge" },
    { id: "ar3", name: "Miguel Reyes", status: "30%" },
  ],
  insight:
    "Learners who received a 'Gentle Nudge' within 3 days of inactivity are 41% more likely to complete their modules this week.",
};
