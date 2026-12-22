import type { Pose } from "./PixelCharacter";

type Act = Generator<void, void, void>;
type Pair = readonly [ar: string, en: string];

/** What a scene may ask of him. Everything it names is looked up in the page in front. */
export type Stage = {
  /** Elements of the current page that are fully on screen. */
  find: (selector: string) => HTMLElement[];
  /** Jumps on top of something. `part` runs from its left edge to its right. */
  hop: (target: HTMLElement | undefined, part?: number) => Act;
  /** Holds a pose where he stands and says a line for as long as it takes to read. */
  act: (pose: Pose, line?: Pair, ms?: number) => Act;
  /** Down to the taskbar, beside the window. */
  home: () => Act;
  shake: (target: HTMLElement | undefined, force: number) => void;
  /** A camera flash, or a cloud of smoke. */
  burst: (kind: "flash" | "smoke", target?: HTMLElement) => void;
  /** Blown into the air. He comes down on his own. */
  launch: () => Act;
  /** Flies from one side of the window to the other with a letter. */
  deliver: () => Act;
  /** Holds up an app icon the visitor can press. */
  offer: (app: string, line: Pair) => Act;
};
type Beat = {
  id: string;
  /** Holds the scene back until its part of the page is on screen. */
  ready?: (stage: Stage) => boolean;
  play: (stage: Stage) => Act;
};
type Page = {
  beats: Beat[];
  /** The visitor pressed or changed something here. */
  answer?: (target: HTMLElement, stage: Stage) => (() => Act) | undefined;
};

const target = (name: string) => `[data-pixel-target="${name}"]`;

const secrets: Record<string, { ask: Pair; told: Pair; last?: boolean }> = {
  satt: {
    ask: ["الموقع ده بيتكلم لغتين. تعرف بيقلب إزاي؟", "This site speaks two languages. Know how it switches?"],
    told: ["اللغة بتقلب، والصفحة كلها بتلف معاها.", "The language flips, and the whole page turns with it."],
  },
  "cancer-center": {
    ask: ["الرقم ده ماتحطش هنا صدفة. تعرف ليه؟", "This number isn’t here by accident. Want to know why?"],
    told: ["عشان الزائر يوصل من غير ما يتوه.", "So visitors get where they need to go."],
  },
  "caper-egypt": {
    ask: ["الموقع كله داخل من باب واحد. تشوف وراه إيه؟", "One front door for the whole site. Want to see behind it?"],
    told: ["باب واحد، ووراه كذا خدمة.", "One door, several services behind it."],
  },
  carelink: {
    ask: ["اتنين عايزين نفس الميعاد… مين ياخده؟", "Two people want the same slot… who gets it?"],
    told: ["محدش بياخد ميعاد حد!", "Nobody takes anybody’s slot!"], last: true,
  },
};

function project(slug: string): Page {
  const secret = secrets[slug];
  return {
    beats: [{
      id: "secret",
      ready: ({ find }) => find(`${target("note")}, ${target("live")}`).length > 0,
      *play(stage) {
        const notes = secret ? stage.find(target("note")) : [];
        const note = secret?.last ? notes.at(-1) : notes[0];
        if (note) {
          yield* stage.hop(note);
          yield* stage.act("balance", undefined, 900);
          yield* stage.act("suspicious", secret.ask, 3200);
          yield* stage.act("wink", ["دوس على الرقم وأنا أقولك.", "Press the number and I’ll tell you."], 3600);
        } else {
          yield* stage.hop(stage.find(target("live"))[0]);
          yield* stage.act("peek", ["ده موقع شغال بجد. تدخله؟", "This one’s a real, working site. Want to go in?"], 3800);
        }
        yield* stage.home();
      },
    }],
    answer: (pressed, stage) => secret && pressed.closest(target("note")) ? function* () {
      yield* stage.launch();
      yield* stage.act("cheer", secret.told, 2600);
    } : undefined,
  };
}

const pages: Record<string, Page> = {
  welcome: { beats: [{
    id: "escape",
    *play(stage) {
      yield* stage.act("stretch", ["الشاشة دي كلها بتاعتي؟", "This whole screen is mine?"]);
      const explore = stage.find(target("explore"))[0];
      if (!explore) return;
      yield* stage.hop(explore);
      yield* stage.act("cheer", ["كل الحكايات ورا الزرار ده.", "All the stories are behind this button."], 2600);
      yield* stage.home();
    },
  }] },

  work: { beats: [{
    id: "detective",
    ready: ({ find }) => find(target("card")).length > 0,
    *play(stage) {
      yield* stage.act("sneak", ["هششش… فيه حاجة هنا تستاهل.", "Shhh… there’s something good in here."]);
      const cards = stage.find(target("card")).slice(0, 2);
      yield* stage.hop(cards[0], .3);
      yield* stage.act("suspicious", ["دي؟…", "This one?…"], 1300);
      if (cards[1]) {
        yield* stage.hop(cards[1], .5);
        yield* stage.act("think", ["ولا دي؟…", "Or this one?…"], 1300);
      }
      stage.burst("flash", cards.at(-1));
      yield* stage.act("photo", undefined, 700);
      yield* stage.act("cheer", ["لقيتها! دوس وادخل جوّه.", "Found it! Press it and step inside."], 3400);
      yield* stage.home();
    },
  }] },

  about: { beats: [{
    id: "double",
    ready: ({ find }) => find("header img").length > 0,
    *play(stage) {
      const portrait = stage.find("header img")[0];
      yield* stage.hop(portrait);
      yield* stage.act("cool", ["مين الأصلي؟", "Which one’s the original?"], 2200);
      stage.burst("flash", portrait);
      yield* stage.act("photo", undefined, 700);
      yield* stage.act("wink", ["هو بيبرمج… وأنا اللي بتصوّر.", "He writes the code… I do the photos."], 2800);
      yield* stage.home();
    },
  }, {
    id: "services",
    ready: ({ find }) => find(target("services")).length > 1,
    *play(stage) {
      const lines: Pair[] = [
        ["دي لو عايز موقع بلغتين.", "This one’s for a site in two languages."],
        ["ودي لو شغلك محتاج نظام.", "This one’s for work that needs a system."],
        ["ودي لو زهقت من التكرار.", "And this one’s for when you’re tired of repeating yourself."],
      ];
      const cards = stage.find(target("services"));
      const poses: Pose[] = ["wave", "think", "cool"];
      for (const [index, card] of cards.slice(0, 3).entries()) {
        yield* stage.hop(card);
        yield* stage.act(poses[index], lines[index]);
      }
      yield* stage.home();
      yield* stage.act("wink", ["دوس على اللي شبهك.", "Press the one that sounds like you."]);
    },
  }] },

  pop: {
    beats: [{
      id: "jammed",
      ready: ({ find }) => find(target("dispense")).length > 0 && !find("article").length,
      *play(stage) {
        const button = stage.find(target("dispense"))[0];
        const machine = button?.closest<HTMLElement>("section > div") ?? undefined;
        yield* stage.hop(machine);
        yield* stage.act("suspicious", ["فيه فكرة محشورة جوّه!", "There’s an idea stuck in here!"]);
        for (const force of [3, 6, 10]) {
          stage.shake(machine, force);
          yield* stage.act("dust", undefined, 520);
        }
        yield* stage.hop(button);
        stage.shake(machine, 5);
        yield* stage.act("startled", ["دوس اطبع قبل ما تنفجر!", "Press Print before it blows!"], 3600);
        yield* stage.home();
      },
    }],
    answer: (pressed, stage) => pressed.closest(target("dispense")) ? function* () {
      const machine = stage.find(target("dispense"))[0]?.closest<HTMLElement>("section > div") ?? undefined;
      stage.shake(machine, 9);
      yield* stage.act("startled", undefined, 620);
      stage.burst("smoke");
      yield* stage.launch();
      yield* stage.act("cheer", ["طلعت! اقراها وهي سخنة.", "It’s out! Read it while it’s hot."]);
    } : pressed.closest(target("save")) ? function* () {
      yield* stage.act("heart", ["في الصندوق، وأنا حارسها.", "It’s in your inbox, and I’m guarding it."]);
    } : undefined,
  },

  lab: {
    beats: [{
      id: "forbidden",
      ready: ({ find }) => find(target("experiment")).length > 1,
      *play(stage) {
        yield* stage.hop(stage.find(target("experiment"))[1]);
        yield* stage.act("surrender", ["ممنوع اللمس!", "Do not touch!"], 1900);
        yield* stage.act("suspicious", ["خصوصًا الزرار ده…", "Especially this button…"], 2200);
        yield* stage.act("wink", ["شكلك هتدوس.", "You’re going to press it, aren’t you?"], 2800);
        yield* stage.home();
      },
    }],
    answer: (pressed, stage) => pressed.closest("button, select") ? function* () {
      stage.burst("smoke");
      yield* stage.act("dizzy", ["قلتلك!", "I told you!"], 1700);
      yield* stage.act("cool", ["استنى… طلعت أحلى.", "Wait… it looks better now."], 2200);
    } : undefined,
  },

  inbox: { beats: [{
    id: "vault",
    *play(stage) {
      const ideas = stage.find(target("idea"));
      yield* stage.hop(ideas[0] ?? stage.find("section > div")[0], .4);
      if (!ideas.length) {
        yield* stage.act("snooze", ["بقالي ساعة بحرس الهوا!", "I’ve been guarding thin air for an hour!"], 2600);
        yield* stage.home();
        yield* stage.offer("pop", ["تعالى نطبع أول فكرة.", "Come on, let’s print your first idea."]);
        return;
      }
      yield* stage.act("suspicious", ["محدش يقرّب! دي أفكارك.", "Stand back! These ideas are yours."], 2400);
      yield* stage.act("wink", ideas.length > 1
        ? ["اختار اتنين ونشوف لو اتخلطوا.", "Pick two and let’s see them mixed."]
        : ["فكرة كمان ونقدر نخلطهم.", "One more idea and we can mix them."], 2800);
      yield* stage.home();
    },
  }] },

  contact: {
    beats: [{
      id: "postman",
      *play(stage) {
        yield* stage.home();
        yield* stage.act("wave", ["البوسطجي وصل!", "The postman’s here!"], 1700);
        yield* stage.act("shy", ["اكتب براحتك، مش هبص.", "Take your time. I won’t peek."], 2400);
      },
    }],
    answer: (pressed, stage) => pressed.closest('form [type="submit"], form button:not([type="button"])') ? function* () {
      yield* stage.act("think", undefined, 500);
      if (document.querySelector('[data-window="contact"] [data-message-ready]')) yield* stage.deliver();
    } : undefined,
  },

  settings: {
    beats: [{
      id: "model",
      *play(stage) {
        yield* stage.home();
        yield* stage.act("shy", ["هتغيّر شكلي؟ بالراحة!", "Giving me a makeover? Go easy!"], 2400);
      },
    }],
    answer: (pressed, stage) => pressed.matches('[name="idea-wallpaper"]') ? function* () {
      stage.burst("flash");
      yield* stage.act("cool", ["أهو… ديكور جديد!", "There… a whole new set!"]);
    } : pressed.matches("[data-pixel-mode]") && (pressed as HTMLSelectElement).value === "mischievous" ? function* () {
      yield* stage.act("dance", ["دلوقتي بدأنا!", "Now we’re talking!"]);
    } : undefined,
  },

  desktop: { beats: [{
    id: "party",
    *play(stage) {
      yield* stage.act("cheer", ["قفلت كله؟ الساحة بقت بتاعتي!", "All closed? The floor is mine!"]);
      yield* stage.act("dance", undefined, 2400);
      yield* stage.offer("work", ["لما تزهق، الحكايات هنا.", "When you’re bored, the stories are in here."]);
    },
  }] },
};

const projects = new Map<string, Page>();

/** The script for whatever window is in front. */
export function scriptFor(id: string | undefined): Page | undefined {
  if (!id) return pages.desktop;
  if (!id.startsWith("project-")) return pages[id];
  const slug = id.slice("project-".length);
  const known = projects.get(slug) ?? project(slug);
  projects.set(slug, known);
  return known;
}
