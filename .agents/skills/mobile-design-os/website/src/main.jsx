import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Copy,
  FileCode,
  List,
  Moon,
  Sun,
  X,
} from "@phosphor-icons/react";
import "./styles.css";

const assetUrl = (path) => `${import.meta.env.BASE_URL}${path}`;

const caseAssets = [
  {
    id: "diary",
    image: assetUrl("cases/diary-shiguang.webp"),
  },
  {
    id: "commerce",
    image: assetUrl("cases/commerce-mori.webp"),
  },
  {
    id: "fitness",
    image: assetUrl("cases/fitness-form.webp"),
  },
  {
    id: "workspace",
    image: assetUrl("cases/workspace-atlas.webp"),
  },
];

const featureLayouts = [
  {
    className: "feature-card feature-card-wide feature-card-accent",
    label: "FROM IDEA",
  },
  {
    className: "feature-card feature-card-directions feature-card-tall",
    visual: "directions",
  },
  {
    className: "feature-card",
    label: "CHOOSE",
  },
  {
    className: "feature-card feature-card-dark",
    label: "COMPLETE",
  },
];

const copyByLanguage = {
  zh: {
    lang: "zh-CN",
    meta: {
      title: "Mobile Design OS | 一个想法，三种移动设计方向",
      description: "面向 Codex 的移动产品设计 Skill：从一句产品想法开始，比较三种视觉方向，选定后继续完成流程、页面、状态与交付。",
    },
    skip: "跳到主要内容",
    homeLabel: "Mobile Design OS 首页",
    navLabel: "主要导航",
    nav: ["案例", "它能做什么", "如何使用"],
    languageSwitch: "Switch to English",
    theme: {
      toLight: "切换到浅色模式",
      toDark: "切换到深色模式",
      lightTitle: "浅色模式",
      darkTitle: "深色模式",
    },
    menu: { open: "打开导航", close: "关闭导航" },
    imageError: "案例图暂时无法加载",
    hero: {
      line1: "一个想法，三种方向。",
      line2: "选中一个，继续做完整。",
      lede: "不把第一张漂亮界面当成答案。先比较，再选择，然后把选中的方向推进到完整移动产品设计。",
      primary: "安装 Mobile Design OS",
      secondary: "查看案例",
      caption: "拾光日记，中文内容型产品的视觉探索。",
    },
    promiseLabel: "Skill 特点",
    promises: [
      ["想法", "从一句描述开始"],
      ["方向", "先看三种视觉感觉"],
      ["页面", "继续完成核心流程"],
      ["交付", "衔接原型与开发"],
    ],
    casesHeading: "一种方法，做出不同气质。",
    casesIntro: "日记、电商、打卡记录或个人工作台，每个产品都从自己的用户与场景开始。",
    casesLabel: "案例场景",
    caseLabels: { tone: "风格", focus: "设计重点" },
    cases: [
      {
        category: "日记",
        title: "拾光日记",
        summary: "让记录、情绪和回忆自然连在一起，中文内容依然轻盈、清楚、有温度。",
        alt: "拾光日记的三个中文移动界面，展示今天、记录和回忆",
        tone: "明亮、松弛、生活化",
        focus: "内容阅读、快速记录、图片与情绪表达",
      },
      {
        category: "电商",
        title: "MORI 小批次茶与器物",
        summary: "把发现、商品判断和结账变成一条流畅的移动购买路径。",
        alt: "MORI 电商案例的三个移动界面，展示商品发现、详情和购物袋",
        tone: "克制、精致、商业化",
        focus: "商品展示、购买决策、结账动作",
      },
      {
        category: "打卡记录",
        title: "FORM 健身记录",
        summary: "训练前、组间记录和完成总结共享同一套清晰的运动语言。",
        alt: "FORM 健身记录的三个移动界面，展示今日训练、组数记录和完成总结",
        tone: "有力、直接、运动编辑",
        focus: "训练计划、即时记录、完成反馈",
      },
      {
        category: "个人工作台",
        title: "ATLAS 每日工作台",
        summary: "用优先级、下一动作和日终回顾，组成轻量的个人执行闭环。",
        alt: "ATLAS 个人工作台的三个移动界面，展示今日优先级、项目动作和日终回顾",
        tone: "冷静、专注、工具感",
        focus: "今日任务、项目推进、工作回顾",
      },
    ],
    featuresHeading: "它会帮你把想法做完整。",
    featuresIntro: "不需要先学会写复杂提示词。说清楚你想做什么，剩下的让 Skill 带着你完成。",
    features: [
      { title: "从一句产品想法开始", body: "描述用户、场景和你想解决的问题，Skill 会把模糊想法整理成可以继续设计的产品方向。" },
      { title: "不套模板", body: "同一个产品起点，也可以走向编辑感、工具感或运动感。" },
      { title: "先看三种方向", body: "在继续扩展页面前，先选中真正喜欢的视觉感觉。" },
      { title: "不止一张封面", body: "继续完成核心流程、关键页面和真实使用中的各种状态。" },
    ],
    howHeading: "像和设计搭档聊天一样简单。",
    howIntro: "不用理解内部结构，也不用手动拼接流程。",
    howSteps: [
      { title: "告诉它你想做什么", body: "一句话、几张参考图，或者一份现有需求都可以成为起点。" },
      { title: "选择喜欢的方向", body: "Skill 先给出三个可比较的视觉方案，由你决定产品气质。" },
      { title: "继续完成整套产品", body: "选定方向后，继续扩展页面、交互状态、原型和开发交接。" },
    ],
    tryHeading: "下一款移动产品，从一句话开始。",
    examplePrompt: "$mobile-design-os 帮我做一个个人工作台 App，用来管理今天最重要的三件事、项目下一步和日终回顾。整体简洁、专注，适合每天使用。",
    copied: "已复制",
    copy: "复制示例",
    builtBy: "由 Xinvtech 打造",
  },
  en: {
    lang: "en",
    meta: {
      title: "Mobile Design OS | One brief, three mobile design directions",
      description: "A Codex mobile design skill that turns one product idea into three comparable visual directions, then carries your choice into flows, screens, states, and handoff.",
    },
    skip: "Skip to main content",
    homeLabel: "Mobile Design OS home",
    navLabel: "Primary navigation",
    nav: ["Cases", "What it does", "How it works"],
    languageSwitch: "切换到中文",
    theme: {
      toLight: "Switch to light mode",
      toDark: "Switch to dark mode",
      lightTitle: "Light mode",
      darkTitle: "Dark mode",
    },
    menu: { open: "Open navigation", close: "Close navigation" },
    imageError: "This case image could not be loaded",
    hero: {
      line1: "One brief. Three directions.",
      line2: "Choose one. Build it through.",
      lede: "Do not treat the first polished screen as the answer. Compare first, choose deliberately, then carry the winner into a complete mobile product design.",
      primary: "Install Mobile Design OS",
      secondary: "Explore cases",
      caption: "Shiguang Diary, a visual exploration for a Chinese content product.",
    },
    promiseLabel: "What the Skill covers",
    promises: [
      ["Idea", "Start with one sentence"],
      ["Direction", "Compare three visual routes"],
      ["Screens", "Complete the core flows"],
      ["Handoff", "Connect prototype and code"],
    ],
    casesHeading: "One method. Four distinct personalities.",
    casesIntro: "Diary, commerce, fitness tracking, or a personal workspace—each product begins with its own users and context.",
    casesLabel: "Case categories",
    caseLabels: { tone: "Tone", focus: "Design focus" },
    cases: [
      {
        category: "Diary",
        title: "Shiguang Diary",
        summary: "Connect daily notes, moods, and memories in a light, warm reading experience.",
        alt: "Three Shiguang Diary mobile screens showing Today, Write, and Memories",
        tone: "Bright, relaxed, everyday",
        focus: "Reading, quick capture, photos, and mood",
      },
      {
        category: "Commerce",
        title: "MORI Tea & Objects",
        summary: "Turn discovery, product evaluation, and checkout into one fluid mobile purchase journey.",
        alt: "Three MORI commerce screens showing discovery, product details, and the shopping bag",
        tone: "Restrained, refined, commercial",
        focus: "Merchandising, purchase decisions, checkout",
      },
      {
        category: "Fitness log",
        title: "FORM Fitness Log",
        summary: "Give planning, set-by-set tracking, and completion feedback one clear athletic language.",
        alt: "Three FORM fitness screens showing today's workout, set tracking, and completion summary",
        tone: "Strong, direct, athletic editorial",
        focus: "Workout plans, live logging, completion feedback",
      },
      {
        category: "Workspace",
        title: "ATLAS Daily Workspace",
        summary: "Create a lightweight execution loop around priorities, next actions, and end-of-day review.",
        alt: "Three ATLAS workspace screens showing priorities, project actions, and daily review",
        tone: "Calm, focused, utilitarian",
        focus: "Daily tasks, project momentum, work review",
      },
    ],
    featuresHeading: "It helps you finish the product, not just the first screen.",
    featuresIntro: "You do not need to master complex prompts. Explain what you want to build, then let the Skill guide the design work.",
    features: [
      { title: "Start with one product idea", body: "Describe the users, context, and problem. The Skill turns a rough thought into a product direction you can design." },
      { title: "No fixed template", body: "The same product starting point can become editorial, utilitarian, or active." },
      { title: "Compare three directions", body: "Choose the visual character you actually want before expanding the rest of the screens." },
      { title: "More than a cover", body: "Continue into core flows, key screens, and the states that appear in real use." },
    ],
    howHeading: "As simple as talking to a design partner.",
    howIntro: "No internal architecture to learn. No workflow to assemble by hand.",
    howSteps: [
      { title: "Describe what you want to build", body: "A sentence, a few references, or an existing brief can all be the starting point." },
      { title: "Choose the direction you prefer", body: "The Skill presents three comparable visual routes, and you decide the product character." },
      { title: "Complete the product", body: "After choosing a direction, continue into screens, interaction states, prototypes, and developer handoff." },
    ],
    tryHeading: "Your next mobile product starts with one sentence.",
    examplePrompt: "$mobile-design-os Build a personal workspace app for today's three priorities, the next action for every project, and an end-of-day review. Keep it simple, focused, and comfortable for daily use.",
    copied: "Copied",
    copy: "Copy example",
    builtBy: "Built by Xinvtech",
  },
};

function ThemeToggle({ theme, labels, onToggle }) {
  const isDark = theme === "dark";

  return (
    <button
      className="icon-button"
      type="button"
      onClick={onToggle}
      aria-label={isDark ? labels.toLight : labels.toDark}
      title={isDark ? labels.lightTitle : labels.darkTitle}
    >
      {isDark ? <Sun size={18} weight="bold" /> : <Moon size={18} weight="bold" />}
    </button>
  );
}

function CaseImage({ item, errorText, priority = false }) {
  const [status, setStatus] = useState("loading");

  return (
    <div className={`case-media-frame case-${item.id} is-${status}`}>
      {status === "loading" && <div className="image-skeleton" aria-hidden="true" />}
      {status === "error" ? (
        <div className="image-error" role="status">
          <FileCode size={28} weight="duotone" />
          <span>{errorText}</span>
        </div>
      ) : (
        <img
          src={item.image}
          alt={item.alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("error")}
        />
      )}
    </div>
  );
}

function DirectionStudy() {
  return (
    <div className="direction-study" aria-hidden="true">
      <span className="direction-origin">ONE BRIEF / THREE DIRECTIONS</span>
      <div className="direction-card direction-card-editorial">
        <span>01 / EDITORIAL</span>
        <strong>Aa</strong>
        <span className="direction-lines"><i /><i /><i /></span>
      </div>
      <div className="direction-card direction-card-utility">
        <span>02 / UTILITY</span>
        <strong>12</strong>
        <span className="direction-lines"><i /><i /><i /></span>
      </div>
      <div className="direction-card direction-card-active">
        <span>03 / ACTIVE</span>
        <strong>→</strong>
        <span className="direction-lines"><i /><i /><i /></span>
      </div>
    </div>
  );
}

function App() {
  const [activeCase, setActiveCase] = useState(caseAssets[1].id);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem("mdos-language");
    if (saved === "zh" || saved === "en") return saved;
    return navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
  });
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("mdos-theme");
    if (saved) return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  const copy = copyByLanguage[language];
  const cases = useMemo(
    () => caseAssets.map((item, index) => ({ ...item, ...copy.cases[index] })),
    [copy],
  );
  const featureCards = useMemo(
    () => featureLayouts.map((item, index) => ({ ...item, ...copy.features[index] })),
    [copy],
  );
  const currentCase = useMemo(
    () => cases.find((item) => item.id === activeCase) ?? cases[0],
    [activeCase, cases],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("mdos-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = copy.lang;
    document.title = copy.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", copy.meta.description);
    localStorage.setItem("mdos-language", language);
  }, [copy, language]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll("[data-reveal]");
    if (reduceMotion) {
      targets.forEach((node) => node.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 },
    );
    targets.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const toggleLanguage = () => {
    setLanguage((current) => (current === "zh" ? "en" : "zh"));
    setCopied(false);
    closeMenu();
  };

  const copyExample = async () => {
    await navigator.clipboard.writeText(copy.examplePrompt);
    setCopied(true);
  };

  return (
    <>
      <a className="skip-link" href="#main">{copy.skip}</a>
      <header className="site-header">
        <a className="brand" href="#top" aria-label={copy.homeLabel}>
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span>Mobile Design OS</span>
        </a>

        <nav className={`site-nav ${menuOpen ? "is-open" : ""}`} aria-label={copy.navLabel}>
          <a href="#cases" onClick={closeMenu}>{copy.nav[0]}</a>
          <a href="#features" onClick={closeMenu}>{copy.nav[1]}</a>
          <a href="#how" onClick={closeMenu}>{copy.nav[2]}</a>
        </nav>

        <div className="header-actions">
          <button
            className="language-button"
            type="button"
            lang={language === "zh" ? "en" : "zh-CN"}
            aria-label={copy.languageSwitch}
            title={copy.languageSwitch}
            onClick={toggleLanguage}
          >
            {language === "zh" ? "EN" : "中文"}
          </button>
          <ThemeToggle
            theme={theme}
            labels={copy.theme}
            onToggle={() => setTheme(theme === "dark" ? "light" : "dark")}
          />
          <button
            className="icon-button menu-button"
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? copy.menu.close : copy.menu.open}
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
          </button>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-copy" data-reveal>
            <p className="eyebrow">Mobile Design Skill for Codex</p>
            <h1><span>{copy.hero.line1}</span><span>{copy.hero.line2}</span></h1>
            <p className="hero-lede">{copy.hero.lede}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="https://github.com/Xinvtech/mobile-design-os#install-mobile-design-os">
                {copy.hero.primary} <ArrowUpRight size={18} weight="bold" />
              </a>
              <a className="button button-secondary" href="#cases">
                {copy.hero.secondary} <ArrowDownRight size={18} weight="bold" />
              </a>
            </div>
          </div>

          <figure className="hero-visual" data-reveal>
            <CaseImage item={cases[0]} errorText={copy.imageError} priority />
            <figcaption>{copy.hero.caption}</figcaption>
          </figure>
        </section>

        <section className="promise-strip" aria-label={copy.promiseLabel} data-reveal>
          {copy.promises.map(([title, body]) => (
            <div key={title}><strong>{title}</strong><span>{body}</span></div>
          ))}
        </section>

        <section className="cases-section section-shell" id="cases">
          <div className="section-heading" data-reveal>
            <h2>{copy.casesHeading}</h2>
            <p>{copy.casesIntro}</p>
          </div>

          <div className="case-explorer" data-reveal>
            <div className="case-tabs" role="tablist" aria-label={copy.casesLabel}>
              {cases.map((item) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCase === item.id}
                  aria-controls="case-panel"
                  key={item.id}
                  className={activeCase === item.id ? "is-active" : ""}
                  onClick={() => setActiveCase(item.id)}
                >
                  <span>{item.category}</span>
                  <ArrowUpRight size={18} weight="bold" />
                </button>
              ))}
            </div>

            <div className="case-panel" id="case-panel" role="tabpanel" aria-live="polite">
              <CaseImage key={currentCase.id} item={currentCase} errorText={copy.imageError} />
              <div className="case-copy">
                <div>
                  <span className="case-category">{currentCase.category}</span>
                  <h3>{currentCase.title}</h3>
                  <p>{currentCase.summary}</p>
                </div>
                <dl>
                  <div><dt>{copy.caseLabels.tone}</dt><dd>{currentCase.tone}</dd></div>
                  <div><dt>{copy.caseLabels.focus}</dt><dd>{currentCase.focus}</dd></div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        <section className="features-section section-shell" id="features">
          <div className="section-heading compact" data-reveal>
            <h2>{copy.featuresHeading}</h2>
            <p>{copy.featuresIntro}</p>
          </div>
          <div className="feature-grid">
            {featureCards.map((item) => (
              <article className={item.className} key={item.title} data-reveal>
                {item.visual === "directions" && <DirectionStudy />}
                <div className="feature-card-content">
                  {item.label && <span>{item.label}</span>}
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="how-section section-shell" id="how">
          <div className="how-intro" data-reveal>
            <h2>{copy.howHeading}</h2>
            <p>{copy.howIntro}</p>
          </div>
          <ol className="how-grid">
            {copy.howSteps.map((item) => (
              <li key={item.title} data-reveal>
                <span className="how-check" aria-hidden="true"><Check size={16} weight="bold" /></span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="try-section section-shell">
          <div className="try-panel" data-reveal>
            <div>
              <p className="eyebrow">TRY IT IN CODEX</p>
              <h2>{copy.tryHeading}</h2>
            </div>
            <div className="prompt-box">
              <code>{copy.examplePrompt}</code>
              <button className="copy-button" type="button" onClick={copyExample}>
                {copied ? <Check size={18} weight="bold" /> : <Copy size={18} weight="bold" />}
                {copied ? copy.copied : copy.copy}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="company-lockup">
          <img src={assetUrl("xinvtech-logo.webp")} alt="Xinvtech" />
          <span>{copy.builtBy}</span>
        </div>
        <p>Mobile Design OS</p>
        <p>© 2026 Xinvtech</p>
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
