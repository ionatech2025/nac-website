/**
 * Static Contact FAQs (ISSUE-005). Replace copy when NAC supplies final Q&As.
 */

export type ContactFaq = {
  id: string;
  question: string;
  answer: string;
};

export const CONTACT_FAQS: ContactFaq[] = [
  {
    id: "visit",
    question: "Where is the NAC office?",
    answer:
      "Network for Active Citizens (NAC) is based in Kampala, Uganda. The physical and postal addresses on this page come from our published contact details. Use the map pin to find us.",
  },
  {
    id: "inquiry-reply",
    question: "How do I send a general inquiry?",
    answer:
      "Use the inquiry form on the Contact Us page. Include your name, email, subject and message so we can reply. We aim to respond as soon as we can during working days.",
  },
  {
    id: "anonymous",
    question: "Can I raise a concern anonymously?",
    answer:
      "Yes. Use the anonymous complaints page linked from Contact Us. That form does not ask for your name or contact details. Do not put identifying information in the description if you want to stay anonymous.",
  },
  {
    id: "complaint-retention",
    question: "What happens after I submit an anonymous complaint?",
    answer:
      "You will see a confirmation on the page only — there is no email acknowledgement. Staff can review the submission, and complaints are deleted automatically after 30 days.",
  },
  {
    id: "which-form",
    question: "Should I use the inquiry form or the complaints form?",
    answer:
      "Use the inquiry form when you want a reply by email. Use the anonymous complaints form when you need to report a concern without sharing your identity.",
  },
];
