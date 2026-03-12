import { LearnerLayout } from "@/components/layout/learner-layout";

export default function LearnerRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LearnerLayout>{children}</LearnerLayout>;
}
