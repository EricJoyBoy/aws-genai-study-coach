import type { ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Cloud,
  Columns2,
  CodeXml,
  Download,
  ExternalLink,
  House,
  Layers,
  ListChecks,
  Map,
  Menu,
  Search,
  SearchCheck,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  href,
  lessons,
  questions,
  repository,
  root,
  skillCount,
  taskPath,
  tasks,
} from "./content.js";
import { Home, StudyPath, Library, Lesson, Install, RagGuide, BedrockGuide } from "./study.js";
import { Objective, Practice } from "./practice.js";
import { ComparisonHub, ComparisonPage } from "../app/ComparisonHub.js";
import { comparisons, comparisonTitle } from "../app/comparisons.js";

export type Page = {
  path: string;
  title: string;
  heading: string;
  subtitle: string;
  description: string;
  content: ReactNode;
  parent?: string;
  type?: "CollectionPage" | "LearningResource";
  keywords?: string;
};
const name = "AWS GenAI Study Coach";
const exam = "AWS Certified Generative AI Developer – Professional";
export const pages: Page[] = [
  {
    path: "",
    title: "AIP-C01 Study Guide & Practice | " + name,
    heading: name,
    subtitle: exam + " · AIP-C01",
    description:
      "Prepare for the AWS Certified Generative AI Developer – Professional exam with free AIP-C01 lessons, practice questions and flashcards across all five domains.",
    content: <Home />,
  },
  {
    path: "aip-c01/",
    title: "AWS AIP-C01 Exam Guide and Study Path",
    heading: "AIP-C01 study path",
    subtitle: domainsSummary(),
    description:
      "Plan your study time for AWS AIP-C01. Review exam weights, explore the five domains and practice every objective with scenario questions and flashcards.",
    content: <StudyPath />,
    type: "CollectionPage",
    keywords: "exam skills outline domains objectives",
  },
  {
    path: "lessons/",
    title: "AWS Generative AI Lessons for AIP-C01",
    heading: "Lessons",
    subtitle: lessons.length + " lessons · Worked examples and self-checks",
    description:
      "Work through eight AIP-C01 lessons on model serving, safe releases, token quotas, agent reliability, vector search, RAG, policy checks and evaluation.",
    content: <Library />,
    type: "CollectionPage",
  },
  ...lessons.map((lesson, i): Page => ({
    path: lesson.path,
    parent: "lessons/",
    title: lesson.title + " | AWS AIP-C01 Lesson",
    heading: lesson.title,
    subtitle: "Lesson " + (i + 1) + " of " + lessons.length + " · " + lesson.minutes + " min read",
    description: lesson.summary + " A hands-on AIP-C01 lesson.",
    content: <Lesson lesson={lesson} />,
    type: "LearningResource",
    keywords: lesson.body
      .split("\n")
      .filter((l) => l.startsWith("## "))
      .join(" "),
  })),
  {
    path: "comparisons/",
    title: "AWS GenAI Comparison Hub for AIP-C01",
    heading: "Comparison Hub",
    subtitle: "AIP-C01 · Architecture, retrieval, safety and cost",
    description:
      "Compare eight AWS generative AI design decisions with side-by-side tables, scenario diagrams, AWS documentation and linked AIP-C01 practice questions.",
    content: (
      <ComparisonHub items={comparisons} path={(slug) => href("comparisons/" + slug + "/")} />
    ),
    type: "CollectionPage",
    keywords: "compare services decisions",
  },
  ...comparisons.map((item): Page => ({
    path: "comparisons/" + item.slug + "/",
    parent: "comparisons/",
    title: comparisonTitle(item) + " | AWS AIP-C01",
    heading: comparisonTitle(item),
    subtitle: "Comparison Hub · " + item.topic,
    description: item.summary,
    type: "LearningResource",
    keywords: item.summary + " " + item.rows.flat().join(" "),
    content: (
      <ComparisonPage
        item={item}
        hub={href("comparisons/")}
        practice={(id, label) => {
          const question = questions.find((q) => q.id === id);
          if (!question) throw Error("Missing practice question " + id);
          return (
            <a key={id} href={href(taskPath(question.task) + "#" + id)} className="secondary">
              {label} <ArrowRight size={16} />
            </a>
          );
        }}
      />
    ),
  })),
  {
    path: "bedrock/",
    title: "Amazon Bedrock Study Guide for AWS AIP-C01",
    heading: "Amazon Bedrock",
    subtitle: "AIP-C01 study guide · 5 min",
    description:
      "Design a support assistant with Amazon Bedrock. Choose a model interface, retrieve manuals, check permissions and decide what to log.",
    keywords: "Converse API model inference guardrails logging data security",
    content: <BedrockGuide />,
    type: "LearningResource",
  },
  {
    path: "rag/",
    title: "RAG and Hybrid Search in Amazon Bedrock | AIP-C01",
    heading: "RAG and hybrid search",
    subtitle: "AIP-C01 study guide · 5 min",
    description:
      "Diagnose missing documents in Amazon Bedrock Knowledge Bases, compare semantic and hybrid retrieval, then test your reasoning with five RAG scenarios.",
    keywords: "retrieval augmented generation vector store reranking",
    content: <RagGuide />,
    type: "LearningResource",
  },
  {
    path: "quick-check/",
    title: "AIP-C01 Quick Check · Five AWS GenAI Exam Scenarios",
    heading: "AIP-C01 quick check",
    subtitle: "Scenario practice · Answer explanations and AWS references",
    description:
      "Start with one original AWS GenAI practice question for each AIP-C01 domain. Check your reasoning and choose what to study next.",
    content: <Practice mode="quiz" mixed />,
    parent: "practice-questions/",
    type: "LearningResource",
    keywords: "quick check mixed practice quiz",
  },
  {
    path: "practice-questions/",
    title: "AWS AIP-C01 Practice Questions with Explanations",
    heading: "AIP-C01 practice questions",
    subtitle: questions.length + " questions · " + tasks.length + " objectives",
    description:
      "Try " +
      questions.length +
      " free AIP-C01 practice questions. Check each answer, compare explanations for every option and follow the AWS references for each scenario.",
    content: <Practice mode="quiz" />,
    type: "CollectionPage",
    keywords: "quiz test scenarios RAG and hybrid search",
  },
  ...tasks.map((task): Page => ({
    path: task.path,
    parent: "practice-questions/",
    title: task.name + " | AIP-C01 " + task.id + " Practice",
    heading: task.name,
    subtitle: "AIP-C01 · Objective " + task.id + " · " + task.skills.length + " skills",
    description:
      "Practice AIP-C01 " +
      task.id +
      " with " +
      task.questions.length +
      " scenarios. " +
      task.scenario,
    content: <Objective task={task} />,
    type: "LearningResource",
    keywords: task.skills.join(" ") + " quiz flashcards",
  })),
  {
    path: "flashcards/",
    title: "AWS AIP-C01 Flashcards for All Five Exam Domains",
    heading: "AIP-C01 flashcards",
    subtitle: questions.length + " cards · Recall the answer before revealing it",
    description:
      "Review " +
      questions.length +
      " free AWS Generative AI Developer flashcards by exam objective. Start with hybrid search, rate your recall and repeat the cards you missed.",
    content: <Practice mode="flashcards" />,
    type: "CollectionPage",
    keywords: "deck review RAG",
  },
  {
    path: "installation/",
    title: "Install AWS GenAI Study Coach on macOS and Linux",
    heading: "Install Study Coach",
    subtitle: "Local dashboard · macOS and Linux",
    description:
      "Download AWS GenAI Study Coach, launch the local app and study offline with spaced repetition, session history, study guides and an optional Obsidian vault.",
    content: <Install />,
    keywords: "download offline setup install start app",
  },
];
function domainsSummary() {
  return "5 domains · " + tasks.length + " objectives · " + skillCount + " skills";
}
export const missing: Page = {
  path: "404.html",
  title: "Page not found",
  heading: "Page not found",
  subtitle: "This link may have changed.",
  description: "Return to the study dashboard.",
  content: (
    <a className="primary" href={href()}>
      Back to Study Coach
    </a>
  ),
};
function Meta({ page: p }: { page: Page }) {
  const url = new URL(p.path, root).href,
    image = new URL("assets/dashboard.png", root).href;
  const title = p.title.length > 46 || p.title.includes("|") ? p.title : p.title + " | Study Coach";
  const trail = [
    pages[0],
    ...pages.filter((item) => item.path === p.parent),
    ...(p.path ? [p] : []),
  ];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": root.href + "#website",
        url: root.href,
        name,
        inLanguage: "en",
      },
      {
        "@type":
          p.type === "LearningResource" ? ["WebPage", "LearningResource"] : p.type || "WebPage",
        "@id": url + "#webpage",
        url,
        name: p.heading,
        description: p.description,
        inLanguage: "en",
        isPartOf: { "@id": root.href + "#website" },
        ...(p.path ? { breadcrumb: { "@id": url + "#breadcrumbs" } } : {}),
      },
      ...(p.path
        ? [
            {
              "@type": "BreadcrumbList",
              "@id": url + "#breadcrumbs",
              itemListElement: trail.map((t, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: t.heading,
                item: new URL(t.path, root).href,
              })),
            },
          ]
        : []),
    ],
  };
  return (
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{title}</title>
      <meta name="description" content={p.description} />
      <meta name="theme-color" content="#6445e7" />
      <link rel="icon" type="image/svg+xml" href={href("assets/icon.svg")} />
      <link rel="stylesheet" href={href("assets/site.css")} />
      {p === missing ? (
        <meta name="robots" content="noindex" />
      ) : (
        <>
          <link rel="canonical" href={url} />
          <meta name="robots" content="index,follow,max-image-preview:large" />
          {!p.path && process.env.GOOGLE_SITE_VERIFICATION && (
            <meta name="google-site-verification" content={process.env.GOOGLE_SITE_VERIFICATION} />
          )}
          <meta property="og:site_name" content={name} />
          <meta
            property="og:type"
            content={p.type === "LearningResource" ? "article" : "website"}
          />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={p.description} />
          <meta property="og:url" content={url} />
          <meta property="og:image" content={image} />
          <meta property="og:image:alt" content="The AWS GenAI Study Coach dashboard" />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={title} />
          <meta name="twitter:description" content={p.description} />
          <meta name="twitter:image" content={image} />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
            }}
          />
        </>
      )}
      <script type="module" src={href("assets/site.js")} />
    </head>
  );
}
function Sidebar({ page }: { page: Page }) {
  function link(path: string, label: string, Icon: LucideIcon, count?: number) {
    return (
      <a
        href={href(path)}
        aria-current={page.path === path ? "page" : page.parent === path ? "location" : undefined}
      >
        <Icon />
        {label}
        {count && <span className="count">{count}</span>}
      </a>
    );
  }
  return (
    <>
      <button id="shade" hidden className="shade" aria-label="Close navigation" tabIndex={-1} />
      <aside id="sidebar">
        <a className="brand" href={href()}>
          <svg width="35" height="36" viewBox="0 0 42 42" aria-hidden>
            <path fill="#ad9cff" d="M1 27l20 9 20-9v5L21 42 1 32z" />
            <path fill="#8969fa" d="M1 18l20 9 20-9v5L21 33 1 23z" />
            <path fill="#623fea" d="M0 12L21 2l21 10-21 10z" />
          </svg>
          Study Coach
        </a>
        <a className="course" href={href("aip-c01/")}>
          <span className="eyebrow">
            <Cloud size={16} /> AWS • AIP-C01
          </span>
          <strong>Generative AI Developer</strong>
          <small>Professional</small>
        </a>
        <nav aria-label="Main">
          <p className="eyebrow">Study</p>
          {link("", "Today", House)}
          {link("aip-c01/", "Study path", Map)}
          {link("lessons/", "Lessons", BookOpen, lessons.length)}
          <p className="eyebrow">Guides</p>
          {link("comparisons/", "Comparison Hub", Columns2)}
          {link("bedrock/", "Amazon Bedrock", BrainCircuit)}
          {link("rag/", "RAG and search", SearchCheck)}
          <p className="eyebrow">Practice</p>
          {link("practice-questions/", "Quiz", ListChecks, questions.length)}
          {link("flashcards/", "Flashcards", Layers, questions.length)}
        </nav>
        <div className="foot">
          {link("installation/", "Install app", Download)}
          <a href={repository}>
            <CodeXml /> GitHub <ExternalLink size={14} />
          </a>
        </div>
      </aside>
    </>
  );
}
function SearchDialog() {
  return (
    <dialog id="finder" className="panel" aria-label="Search Study Coach">
      <div className="filters">
        <Search size={20} />
        <input
          aria-label="Search by topic or skill number"
          placeholder="Search by topic or skill…"
          type="search"
        />
        <button className="icon" aria-label="Close search">
          <X size={20} />
        </button>
      </div>
      <div className="matches">
        {pages.map((p) => (
          <a key={p.path} href={href(p.path)} data-keywords={p.keywords}>
            <strong>{p.heading}</strong>
            <small>{p.subtitle}</small>
          </a>
        ))}
        <p className="empty" hidden>
          No matches. Try “Bedrock” or a skill number.
        </p>
      </div>
    </dialog>
  );
}
export function Site({ page }: { page: Page }) {
  return (
    <html lang="en">
      <Meta page={page} />
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Sidebar page={page} />
        <main className="workspace" id="main">
          <header className="top">
            <button
              hidden
              className="hamburger icon"
              aria-label="Open navigation"
              aria-controls="sidebar"
              aria-expanded="false"
            >
              <Menu size={23} />
            </button>
            <div className="heading">
              <h1>{page.heading}</h1>
              <p>{page.subtitle}</p>
            </div>
            <button
              hidden
              className="search"
              aria-label="Search Study Coach"
              aria-haspopup="dialog"
            >
              <Search size={18} />
              <span>Search topics and skills</span>
              <kbd>⌘ K</kbd>
            </button>
          </header>
          <noscript>
            <div className="filters">
              {pages
                .filter((p) => !p.parent)
                .map((p) => (
                  <a className="link" key={p.path} href={href(p.path)}>
                    {p.heading}
                  </a>
                ))}
            </div>
          </noscript>
          <div className="stack">{page.content}</div>
          <footer>
            <span>Independent study project. Unaffiliated with Amazon Web Services.</span>
            <a
              className="link"
              href="https://github.com/EricJoyBoy/aws-genai-study-coach/blob/main/content/LICENSE.md"
            >
              Original study material © EricJoyBoy · CC BY 4.0
            </a>
            <a className="link" href={href("installation/")}>
              Get the offline app <Download size={15} />
            </a>
          </footer>
        </main>
        <SearchDialog />
      </body>
    </html>
  );
}
