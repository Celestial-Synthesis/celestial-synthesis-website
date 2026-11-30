export const site = {
  name: "Celestial Synthesis",
  url: "https://celestialsynthesis.com",
  description: "Celestial Synthesis builds business websites, internal tools, SaaS products, and workflow software including FlowR.",
  email: "contact@celestialsynthesis.com",
};

type Guide = {
  title: string;
  published: string;
  summary: string;
  steps: string[];
  questions: { question: string; answer: string }[];
};

export const guides: Record<string, Guide> = {
  "/": {
    title: "Choosing what to build for your business",
    published: "2026-11-30",
    summary: "Start with a task or business outcome you can observe. For a website, follow how a potential customer goes from discovering your offer to sending an enquiry. For an internal tool, follow a real request as it moves between the people who handle it. This gives the team a concrete first version to discuss.",
    steps: [
      "Write down who will use the software and what they need to accomplish.",
      "Collect a few real examples of where the current process slows people down.",
      "Agree on the smallest workflow that would be useful to a customer or colleague.",
    ],
    questions: [
      {
        question: "What kind of software does Celestial Synthesis build?",
        answer: "The team builds business websites, internal tools, workflow systems, and SaaS products. It also helps teams integrate AI features into existing software and develops FlowR for guided browser workflows.",
      },
      {
        question: "When should I start with a business website?",
        answer: "A business website is a good starting point when customers struggle to understand your offer or reach the right person. Bring examples of common questions and show how people currently discover and contact your business.",
      },
      {
        question: "Where can AI help in an existing workflow?",
        answer: "Start with a well-defined step such as finding information, drafting a response, or sorting incoming requests. Decide what a person should review and what examples you will use to check that the output is useful.",
      },
    ],
  },
  "/about": {
    title: "How we scope a software project",
    published: "2026-11-30",
    summary: "A useful scope starts with the people who do the work. We use examples from their current process to identify the outcome, the systems involved, and the exceptions that can change the design. This gives business and technical teams a shared description of the problem before implementation.",
    steps: [
      "Walk through a representative case from start to finish and note where information changes hands.",
      "Identify the people who can validate the result and the existing systems that need to stay in the workflow.",
      "Use that evidence to decide which features belong in the first release and which depend on feedback from real users.",
    ],
    questions: [
      {
        question: "Who is behind Celestial Synthesis?",
        answer: "Celestial Synthesis is built by engineers with more than 10 years of software experience. The team's background includes graduate study at the National University of Singapore and product engineering for large-scale ecommerce and mobile products.",
      },
      {
        question: "Can I discuss an idea before I know the technical requirements?",
        answer: "Yes. Bring the business problem, who experiences it, and a few examples of the current process. Those details help the team discuss scope and tradeoffs before you commit to a particular implementation.",
      },
      {
        question: "How can I see the team's approach in a working product?",
        answer: "Explore FlowR, the team's browser workflow product. It takes a common handoff problem and turns it into a guided process that someone can follow on the page where the work happens.",
      },
    ],
  },
  "/products": {
    title: "Recording a browser workflow for a teammate",
    published: "2026-11-30",
    summary: "Pick a browser task with a clear starting point and outcome. A setup flow, a repeated support response, or an internal reporting task makes a good first walkthrough. Capture the sequence on the page where the work happens, then use guided replay to check that another person can find each control and understand the next step.",
    steps: [
      "Start from a page and account state your teammate can reproduce. Use suitable example data when demonstrating how to fill in fields.",
      "Record the clicks, inputs, and navigation that move the task forward. Add brief instructions where the person following the walkthrough needs context.",
      "Replay the result once before sharing it. If the interface changes, repair the step that changed and check the walkthrough again before your next handoff.",
    ],
    questions: [
      {
        question: "What does a guided walkthrough show during replay?",
        answer: "The walkthrough points out the relevant elements on the live page and shows instructions next to the action. This helps someone complete the process in context during onboarding, support, or an internal handoff.",
      },
      {
        question: "Which browsers can I use to try the product?",
        answer: "The browser extension is available for 2 browsers, Chrome and Firefox. The product site links to both extension stores and offers a browser playground where you can try recording and replaying a task.",
      },
      {
        question: "What happens when a recorded step no longer matches the page?",
        answer: "The step fixing tools let you re-record the affected interaction. Review the steps around the change as well, especially when the page now asks for different information or uses a different order.",
      },
      {
        question: "How can I share a walkthrough with someone else?",
        answer: "Use the product's sharing tools to give a teammate the appropriate access. For an offline handoff, screenshots and exported walkthrough material can support written instructions for the same process.",
      },
    ],
  },
  "/contact": {
    title: "What to include in your first message",
    published: "2026-11-30",
    summary: "A short note is enough to start a conversation about a website, software project, product demo, or partnership. Describe what you want people to be able to do and where they get stuck today. If you already use a website, form, spreadsheet, or other tool for the task, explain how it fits into the workflow.",
    steps: [
      "Describe who will use the result and the task they need to complete.",
      "Give a representative example of the problem. Omit account credentials, production records, and customer information from the initial message.",
      "Mention decisions or constraints we should know about, such as an existing platform, a launch date, or a workflow that must stay available during a transition.",
    ],
    questions: [
      {
        question: "How can I reach the team about a software project?",
        answer: "Email contact@celestialsynthesis.com or use either of the 2 WhatsApp lines listed above for Singapore and Malaysia. Email is convenient when you want to include background, explain a workflow, or share public references.",
      },
      {
        question: "What should I send when asking for a product demo?",
        answer: "Tell us which browser task you want to document, who would follow the walkthrough, and what makes your current handoff difficult. A short description of the task helps us discuss recording, replay, and sharing in your context.",
      },
      {
        question: "Can I get in touch before I have a complete brief?",
        answer: "Yes. Start with the outcome you need and a concrete example of the issue. If several teams are involved or the requirements are still changing, mention that early so the conversation can focus on a workable first step.",
      },
    ],
  },
};
