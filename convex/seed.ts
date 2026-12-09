import { internalMutation } from "./_generated/server";

export const run = internalMutation({
  args: {},
  handler: async (ctx) => {
    // 1. Clear every table so the seed can be re-run safely
    const tables = [
      "hero",
      "about",
      "contact",
      "projects",
      "skills",
      "experience",
      "credentials",
    ] as const;
    for (const table of tables) {
      const rows = await ctx.db.query(table).collect();
      for (const row of rows) await ctx.db.delete(row._id);
    }

    // 2. Single sections: draft and published start identical
    const hero = {
      name: "Miriam kalanda",
      headline: "Building ideas into meaningful digital solutions.",
      intro: "I'm an information technology student, aspirig software developer,and technology enthusiast passionate about creating innovative solutions through software development.",
      stats: [
        { label: "Years of experience", value: "2" },
        { label: "Projects shipped", value: "5" },
      ],
    };
    await ctx.db.insert("hero", { draft: hero, published: hero });

    const about = {
      paragraphs: [
        "I am Miriam Kalanda, a passionate and dedicated Information Technology student at the Malawi University of Business and Applied Sciences (MUBAS). I have a strong interest in software development, web development, mobile application development, and exploring how technology can be used to solve real-world problems.",
        "Throughout my academic journey, I have developed practical skills in programming, database management, networking, and system development. I have experience working with technologies such as Python, JavaScript, TypeScript, React, Flutter, MySQL, HTML, and CSS. I also gained valuable professional experience during my internship at JPI Systems, where I strengthened my technical, communication, teamwork, and problem-solving skills.",
        "Beyond academics, I actively participate in technology and innovation activities. I was awarded 1st place in the TechPearl competition and 4th place in Hackathon 25, experiences that have strengthened my creativity, confidence, and passion for developing innovative solutions.",
        "I consider myself a curious, adaptable, and continuous learner who enjoys challenges and discovering new technologies. My goal is to grow as a technology professional, contribute to meaningful projects, and develop solutions that make a positive impact on people's lives.",
        "I believe every great solution begins with an idea, and I am passionate about turning those ideas into reality."
      ],
    };
    await ctx.db.insert("about", { draft: about, published: about });

    const contact = {
      email: "miriamkalanda7@gmail.com",
      socialLinks: [
        { platform: "GitHub", url: "https://github.com/mimie673" },
        { platform: "LinkedIn", url: "https://www.linkedin.com/feed/" },
      ],
    };
    await ctx.db.insert("contact", { draft: contact, published: contact });

    // 3. List sections: each row gets an order number
    const projects = [
      {
        title: "Portfolio CMS",
        blurb: "My portfolio site and the custom CMS that runs it.",
        techStack: ["Next.js", "Convex", "Tailwind"],
        liveUrl: "https://portfolio-cms-theta-three.vercel.app",
      },
      {
        title: "Her voice",
        blurb: "A Gender based violence reporting platform.",
        techStack: ["TypeScript", "React"],
      },
       {
        title: "Techpearl website",
        blurb: "A General website for a tech company.",
        techStack: ["TypeScript", "React"],
      },
    ];
    for (const [i, p] of projects.entries()) {
      await ctx.db.insert("projects", {
        order: i,
        deletedInDraft: false,
        draft: p,
        published: p,
      });
    }

    const skills = [
      { name: "TypeScript", category: "Languages" },
      { name: "JavaScript", category: "Languages" },
      { name: "React", category: "Frameworks" },
      { name: "Next.js", category: "Frameworks" },
      { name: "Convex", category: "Tools" },
      { name: "Git", category: "Tools" },
    ];
    for (const [i, s] of skills.entries()) {
      await ctx.db.insert("skills", {
        order: i,
        deletedInDraft: false,
        draft: s,
        published: s,
      });
    }

    const experiences = [
      {
        role: "Intern",
        company: "jpi systems",
        startDate: "2026-03-01",
        endDate: "2026-10-01",
        description: "Supported the team as system support engineer.",
      },
    ];
    for (const [i, e] of experiences.entries()) {
      await ctx.db.insert("experience", {
        order: i,
        deletedInDraft: false,
        draft: e,
        published: e,
      });
    }

    const credentials = [
      {
        type: "education" as const,
        title: "BSc Information Technology",
        institution: "Malawi University of Business and Applied Sciences (MUBAS)",
        year: "2026",
      },
      {
        type: "certification" as const,
        title: "MSCE",
        institution: "Stella Maris Secondary School",
        year: "2022",
      },
    ];
    for (const [i, c] of credentials.entries()) {
      await ctx.db.insert("credentials", {
        order: i,
        deletedInDraft: false,
        draft: c,
        published: c,
      });
    }
  },
});