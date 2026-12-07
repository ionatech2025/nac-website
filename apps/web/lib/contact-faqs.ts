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
      "Network for Active Citizens (NAC) is based in Kampala, Uganda. Use the map on this page or the address in Visit & reach us to find us.",
  },
  {
    id: "inquiry-reply",
    question: "How do I send a general inquiry?",
    answer:
      "Use the inquiry form on Contact Us with your name, email, subject and message so we can reply. We aim to respond during working days.",
  },
  {
    id: "which-form",
    question: "Should I use the inquiry form or complaints & feedback?",
    answer:
      "Use the inquiry form when you want a reply by email. Use Complaints & feedback when you need to report a concern or share feedback without sharing your identity.",
  },
  {
    id: "anonymous",
    question: "Can I raise a concern or feedback anonymously?",
    answer:
      "Yes. On Complaints & feedback, choose Complaint or Feedback. The form does not ask for your name or contact details — avoid putting them in the description if you want to stay anonymous.",
  },
  {
    id: "complaint-retention",
    question: "What happens after I submit anonymously?",
    answer:
      "You will see a confirmation on the page only — there is no email acknowledgement. Staff can review the message, and records are deleted automatically after 30 days.",
  },
  {
    id: "membership",
    question: "How can my organisation join NAC?",
    answer:
      "Browse member organisations on the membership page under About NAC. Membership categories, benefits and a Become a Member application are being expanded — until then, send an inquiry expressing interest in joining.",
  },
  {
    id: "partnering",
    question: "How do we partner with NAC?",
    answer:
      "Organisations and networks can partner on programmes, advocacy and youth work. Use the inquiry form with subject “Partnership”, or watch Get Involved for Partner with Us content as it is published.",
  },
  {
    id: "opportunities",
    question: "Where do I find jobs, internships or volunteering?",
    answer:
      "Open Opportunities (under Get Involved when that menu ships) for current openings. Each listing shows the type, dates and how to apply. Closed roles stay visible where archived.",
  },
  {
    id: "programmes",
    question: "What programmes does NAC run?",
    answer:
      "Explore Programmes in the main menu for areas such as governance and participation, youth climate resilience and community journalism. Each page summarises the work and related links.",
  },
  {
    id: "youth-hubs",
    question: "What are Youth Hubs?",
    answer:
      "Youth Hubs are spaces where young people organise, learn and collaborate. See Youth Hubs in the navigation for the list of hubs and details for each space.",
  },
  {
    id: "events-media",
    question: "How do I find events, news or downloads?",
    answer:
      "Events lists upcoming and past activities. Under Media / Resources you can browse photos, videos, downloads and blogs & news as they are published.",
  },
  {
    id: "digital-tools",
    question: "What are NAC’s digital tools?",
    answer:
      "Partner tools such as Youth Go Budget and SLOGBAA are linked from the site footer and programme pages. A dedicated Digital Tools page will list all tools the admin publishes.",
  },
];
