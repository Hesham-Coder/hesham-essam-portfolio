"use client";

import { useId, useState, type CSSProperties } from "react";
import { playgroundCopy, playgroundNumbers, type PlaygroundLanguage } from "./Playground.copy";
import styles from "./Playground.module.css";
import StressDemo, { type Stress } from "./StressDemo";

type Experiment = "design" | "interaction" | "automation" | "comparison" | "stress";
type Idea = { id: string; title: string; detail: string };

const experimentIcons = { design: "▦", interaction: "↳", automation: "⎇", comparison: "◧", stress: "✸" } satisfies Record<Experiment, string>;

const experimentKeys = Object.keys(experimentIcons) as Experiment[];

const palette = {
  Persimmon: "#f18d65",
  Lavender: "#b4a3e5",
  Moss: "#a5bf7e",
  Butter: "#efcc68",
};

const typefaces = {
  en: { Sans: "Arial, Helvetica, sans-serif", Serif: "Georgia, Times New Roman, serif", Mono: "ui-monospace, Consolas, monospace" },
  ar: { Sans: "var(--os-sans, Tahoma, sans-serif)", Serif: '"Noto Naskh Arabic", "Times New Roman", serif', Mono: 'Consolas, "Courier New", monospace' },
};

const layouts = ["Split", "Stacked"] as const;
const themes = ["Light", "Dark"] as const;
const devices = ["Desktop", "Phone"] as const;

type Design = {
  name: string | null;
  color: keyof typeof palette;
  font: keyof typeof typefaces.en;
  layout: (typeof layouts)[number];
  theme: (typeof themes)[number];
  device: (typeof devices)[number];
  radius: number;
};

const defaultDesign: Design = {
  name: null,
  color: "Persimmon",
  font: "Sans",
  layout: "Split",
  theme: "Light",
  device: "Desktop",
  radius: 18,
};

const components = ["Button", "Toggle", "Disclosure"] as const;
const speeds = { Instant: 0, Snappy: 180, Relaxed: 420 };

type Interaction = {
  component: (typeof components)[number];
  speed: keyof typeof speeds;
  color: keyof typeof palette;
};

const triggers = ["New inquiry", "Order received", "Weekly check-in"] as const;
const processors = ["Clean up text", "Add a heading", "Include source"] as const;
const actions = ["Add to inbox", "Create task", "Write to log"] as const;

type Workflow = {
  trigger: (typeof triggers)[number];
  process: (typeof processors)[number];
  action: (typeof actions)[number];
};

const defaultWorkflow: Workflow = {
  trigger: "New inquiry",
  process: "Clean up text",
  action: "Add to inbox",
};

const redesigns = { "Creative studio": "#efad82", "Neighborhood bakery": "#d0b8e5" };
type Redesign = keyof typeof redesigns;

function formatSplit(split: number, lang: PlaygroundLanguage) {
  const { percent } = playgroundNumbers[lang];
  return playgroundCopy[lang].comparison.split(percent.format(split / 100), percent.format((100 - split) / 100));
}

function SelectControl<T extends string>({
  label,
  options,
  optionLabel,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  optionLabel: (option: T) => string;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <label className={styles.control}>
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => <option key={option} value={option}>{optionLabel(option)}</option>)}
      </select>
    </label>
  );
}

function OptionControl<T extends string>({
  label,
  options,
  labels,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className={styles.optionSet}>
      <legend>{label}</legend>
      <div className={styles.segments}>
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)}>
            {labels[option]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function PaletteControl({ lang, value, onChange }: { lang: PlaygroundLanguage; value: Design["color"]; onChange: (value: Design["color"]) => void }) {
  const { accent, colors } = playgroundCopy[lang];
  return (
    <fieldset className={styles.optionSet}>
      <legend>{accent} <span className={styles.controlValue}>{colors[value]}</span></legend>
      <div className={styles.swatches}>
        {(Object.keys(palette) as Design["color"][]).map((name) => (
          <button
            key={name}
            type="button"
            aria-label={colors[name]}
            aria-pressed={value === name}
            title={colors[name]}
            style={{ backgroundColor: palette[name] }}
            onClick={() => onChange(name)}
          >
            {value === name && <span aria-hidden>✓</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function siteVariables(lang: PlaygroundLanguage, design: Design) {
  return {
    "--site-accent": palette[design.color],
    "--site-radius": `${design.radius}px`,
    "--site-type": typefaces[lang][design.font],
  } as CSSProperties;
}

function DesignDemo({ lang, design, onChange }: { lang: PlaygroundLanguage; design: Design; onChange: (design: Design) => void }) {
  const labels = playgroundCopy[lang].design;
  const name = design.name?.trim() || labels.name;
  const radius = lang === "ar" ? `${playgroundNumbers.ar.number.format(design.radius)} بكسل` : `${design.radius}px`;
  const siteStyle = siteVariables(lang, design);

  return (
    <div className={styles.workbench}>
      <div className={styles.tools} role="group" aria-label={labels.controls}>
        <label className={styles.control}>
          <span>{labels.project}</span>
          <input dir="auto" value={design.name ?? labels.name} placeholder={labels.name} maxLength={34} onChange={(event) => onChange({ ...design, name: event.target.value })} />
        </label>
        <PaletteControl lang={lang} value={design.color} onChange={(color) => onChange({ ...design, color })} />
        <SelectControl label={labels.typeface} options={Object.keys(labels.fonts) as Design["font"][]} optionLabel={(font) => labels.fonts[font]} value={design.font} onChange={(font) => onChange({ ...design, font })} />
        <OptionControl label={labels.layout} options={layouts} labels={labels.layouts} value={design.layout} onChange={(layout) => onChange({ ...design, layout })} />
        <OptionControl label={labels.theme} options={themes} labels={labels.themes} value={design.theme} onChange={(theme) => onChange({ ...design, theme })} />
        <label className={styles.control}>
          <span>{labels.corners} <span className={styles.controlValue} aria-hidden>{radius}</span></span>
          <input type="range" min="0" max="32" value={design.radius} aria-valuetext={radius} onChange={(event) => onChange({ ...design, radius: event.target.valueAsNumber })} />
        </label>
      </div>
      <div className={styles.preview}>
        <div className={styles.previewHeader}>
          <span className={styles.previewLabel}>{labels.preview}</span>
          <div className={styles.segments} role="group" aria-label={labels.device}>
            {devices.map((device) => (
              <button key={device} type="button" aria-pressed={device === design.device} onClick={() => onChange({ ...design, device })}>{labels.devices[device]}</button>
            ))}
          </div>
        </div>
        <div className={styles.siteStage}>
          <section className={styles.site} style={siteStyle} data-theme={design.theme} data-device={design.device} data-layout={design.layout} aria-label={labels.previewFor(name)}>
            <div className={styles.browserChrome} aria-hidden><i /><i /><i /><span>{labels.browser}</span></div>
            <div className={styles.siteNav}><strong dir="auto">{name}</strong><span>{labels.studio}</span></div>
            <div className={styles.siteGrid}>
              <div className={styles.sitePitch}>
                <p>{labels.category}</p>
                <h4>{labels.headline}</h4>
                <span className={styles.siteBadge}>{labels.work} <span aria-hidden>{lang === "ar" ? "↖" : "↗"}</span></span>
              </div>
              <div className={styles.siteArt} aria-hidden><i /><i /><i /></div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function InteractionDemo({
  lang,
  interaction,
  onChange,
  count,
  onCount,
  enabled,
  onToggle,
  expanded,
  onExpand,
}: {
  lang: PlaygroundLanguage;
  interaction: Interaction;
  onChange: (interaction: Interaction) => void;
  count: number;
  onCount: () => void;
  enabled: boolean;
  onToggle: () => void;
  expanded: boolean;
  onExpand: () => void;
}) {
  const labels = playgroundCopy[lang].interaction;
  const detailsId = useId();
  const interactionStyle = {
    "--interaction-accent": palette[interaction.color],
    "--interaction-speed": `${speeds[interaction.speed]}ms`,
  } as CSSProperties;

  return (
    <div className={styles.workbench}>
      <div className={styles.tools} role="group" aria-label={labels.controls}>
        <SelectControl label={labels.component} options={components} optionLabel={(component) => labels.components[component]} value={interaction.component} onChange={(component) => onChange({ ...interaction, component })} />
        <SelectControl label={labels.speed} options={Object.keys(speeds) as Interaction["speed"][]} optionLabel={(speed) => labels.speeds[speed]} value={interaction.speed} onChange={(speed) => onChange({ ...interaction, speed })} />
        <PaletteControl lang={lang} value={interaction.color} onChange={(color) => onChange({ ...interaction, color })} />
      </div>
      <div className={styles.preview}>
        <div className={styles.previewHeader}><span className={styles.previewLabel}>{labels.preview}</span></div>
        <div className={styles.interactionStage} style={interactionStyle}>
          <div className={styles.interactionCard}>
            <span className={styles.previewLabel}>{labels.components[interaction.component]}</span>
            {interaction.component === "Button" && (
              <button className={styles.demoButton} type="button" onClick={onCount}>{labels.press} <span aria-hidden>{lang === "ar" ? "↖" : "↗"}</span></button>
            )}
            {interaction.component === "Toggle" && (
              <button className={styles.switch} type="button" role="switch" aria-label={labels.toggle} aria-checked={enabled} onClick={onToggle}>
                <span className={styles.switchTrack} aria-hidden><span /></span>
                <span aria-hidden>{enabled ? labels.on : labels.off}</span>
              </button>
            )}
            {interaction.component === "Disclosure" && (
              <div className={styles.disclosure}>
                <button className={styles.demoButton} type="button" aria-expanded={expanded} aria-controls={detailsId} onClick={onExpand}>
                  {labels.details} <span aria-hidden>{expanded ? "−" : "+"}</span>
                </button>
                <div id={detailsId} className={styles.disclosureContents} aria-hidden={!expanded} data-expanded={expanded}>
                  <div><p>{labels.detailsBody}</p></div>
                </div>
              </div>
            )}
            <p role="status" className={styles.interactionFeedback}>
              {interaction.component === "Button" && count > 0 ? labels.pressed(count) : labels.hints[interaction.component]}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AutomationDemo({
  lang,
  workflow,
  onChange,
  run,
  onRun,
}: {
  lang: PlaygroundLanguage;
  workflow: Workflow;
  onChange: (workflow: Workflow) => void;
  run: number;
  onRun: () => void;
}) {
  const labels = playgroundCopy[lang].automation;
  const sample = labels.samples[workflow.trigger];
  const text = sample.text.trim();
  const output = {
    "Clean up text": text,
    "Add a heading": `${sample.name.toUpperCase()}\n${text}`,
    "Include source": labels.source(sample.source, text),
  }[workflow.process];

  return (
    <div className={styles.workflow}>
      <div className={styles.steps}>
        <div className={styles.step}>
          <span className={styles.stepIcon} aria-hidden>ϟ</span>
          <SelectControl label={labels.trigger} options={triggers} optionLabel={(trigger) => labels.samples[trigger].name} value={workflow.trigger} onChange={(trigger) => onChange({ ...workflow, trigger })} />
          <p>{labels.triggerHelp}</p>
        </div>
        <div className={styles.step}>
          <span className={styles.stepIcon} aria-hidden>≋</span>
          <SelectControl label={labels.process} options={processors} optionLabel={(process) => labels.processors[process]} value={workflow.process} onChange={(process) => onChange({ ...workflow, process })} />
          <p>{labels.processHelp}</p>
        </div>
        <div className={styles.step}>
          <span className={styles.stepIcon} aria-hidden>{lang === "ar" ? "↖" : "↗"}</span>
          <SelectControl label={labels.action} options={actions} optionLabel={(action) => labels.actions[action]} value={workflow.action} onChange={(action) => onChange({ ...workflow, action })} />
          <p>{labels.actionHelp}</p>
        </div>
      </div>
      <div className={styles.runBox}>
        <button className={styles.primary} type="button" onClick={onRun}><span aria-hidden>▷</span> {labels.run}</button>
        <div className={styles.runFeedback} role="status">
          {run > 0 && <><strong>{labels.finished(playgroundNumbers[lang].number.format(run))} {labels.feedback[workflow.action]}</strong><p>{output}</p></>}
          {run === 0 && <p>{labels.runHelp}</p>}
        </div>
      </div>
    </div>
  );
}

function ComparisonDemo({
  lang,
  redesign,
  onRedesign,
  split,
  onSplit,
}: {
  lang: PlaygroundLanguage;
  redesign: Redesign;
  onRedesign: (redesign: Redesign) => void;
  split: number;
  onSplit: (split: number) => void;
}) {
  const labels = playgroundCopy[lang].comparison;
  const example = labels.examples[redesign];
  const comparisonStyle = { "--split": `${split}%`, "--redesign-color": redesigns[redesign] } as CSSProperties;

  return (
    <div className={styles.comparison}>
      <div className={styles.comparisonTools}>
        <SelectControl label={labels.example} options={Object.keys(redesigns) as Redesign[]} optionLabel={(option) => labels.examples[option].name} value={redesign} onChange={onRedesign} />
        <button className={styles.secondary} type="button" onClick={() => onSplit(50)}>{labels.center}</button>
      </div>
      <div className={styles.comparisonStage} style={comparisonStyle}>
        <div className={styles.comparisonBehind} aria-hidden="true">
          <span className={styles.comparisonTag}>{labels.after}</span>
          <div className={styles.afterText}>
            <span>{example.name}</span>
            <strong>{example.title}</strong>
            <p>{example.description}</p>
            <span className={styles.afterAction}>{example.action} <span aria-hidden>{lang === "ar" ? "↖" : "↗"}</span></span>
          </div>
          <span className={styles.afterArt} />
        </div>
        <div className={styles.comparisonBefore} aria-hidden="true">
          <span className={styles.comparisonTag}>{labels.before}</span>
          <div className={styles.beforeText}>
            <small>{labels.welcome}</small>
            <strong>{example.name}</strong>
            <span className={styles.beforeLink}>{example.old}</span>
          </div>
        </div>
        <div className={styles.divider} aria-hidden><span dir="ltr">‹ ›</span></div>
        <input
          className={styles.comparisonRange}
          type="range"
          min="0"
          max="100"
          value={split}
          aria-label={labels.divider}
          aria-valuetext={formatSplit(split, lang)}
          onChange={(event) => onSplit(event.target.valueAsNumber)}
        />
      </div>
      <p className={styles.comparisonCaption}>{labels.caption}</p>
    </div>
  );
}

export default function Playground({
  lang = "en",
  onContact,
  onSave,
  initialExperiment = "design",
  experimentRequest = 0,
}: {
  lang?: PlaygroundLanguage;
  onContact: (context: string) => void;
  onSave: (idea: Idea) => void;
  initialExperiment?: Experiment;
  experimentRequest?: number;
}) {
  const [selection, setSelection] = useState({ request: experimentRequest, current: initialExperiment });
  const experiment = selection.request === experimentRequest ? selection.current : initialExperiment;
  const [design, setDesign] = useState(defaultDesign);
  const [interaction, setInteraction] = useState<Interaction>({ component: "Button", speed: "Snappy", color: "Lavender" });
  const [count, setCount] = useState(0);
  const [enabled, setEnabled] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [workflow, setWorkflow] = useState(defaultWorkflow);
  const [run, setRun] = useState(0);
  const [redesign, setRedesign] = useState<Redesign>("Creative studio");
  const [split, setSplit] = useState(48);
  const [stress, setStress] = useState<Stress>({ build: "ordinary", on: [] });
  const [saved, setSaved] = useState<Partial<Record<Experiment, string>>>({});
  const headingId = useId();

  const copy = playgroundCopy[lang];
  const active = copy.experiments[experiment];
  const { number } = playgroundNumbers[lang];
  const name = design.name?.trim() || copy.design.name;
  const designConfiguration = lang === "ar" ? [
    `\u2068${name}\u2069`,
    `اللون ${copy.colors[design.color]}`,
    `خط ${copy.design.fonts[design.font]}`,
    `تخطيط ${copy.design.layouts[design.layout]}`,
    `مظهر ${copy.design.themes[design.theme]}`,
    `معاينة على ${copy.design.devices[design.device]}`,
    `استدارة ${number.format(design.radius)} بكسل`,
  ].join(" · ") : `${name} · ${design.color} accent · ${design.font} type · ${design.layout} layout · ${design.theme} theme · ${design.device} preview · ${design.radius}px corners`;
  const interactionConfiguration = lang === "ar"
    ? `${copy.interaction.components[interaction.component]} · اللون ${copy.colors[interaction.color]} · حركة ${copy.interaction.speeds[interaction.speed]} (${number.format(speeds[interaction.speed])} مللي ثانية)`
    : `${interaction.component} · ${interaction.color} accent · ${interaction.speed} motion (${speeds[interaction.speed]}ms)`;
  const configuration = {
    design: designConfiguration,
    interaction: interactionConfiguration,
    automation: [copy.automation.samples[workflow.trigger].name, copy.automation.processors[workflow.process], copy.automation.actions[workflow.action]].join(lang === "ar" ? " ← " : " → "),
    comparison: lang === "ar"
      ? `إعادة تصميم ${copy.comparison.examples[redesign].name} · ${formatSplit(split, lang)}`
      : `${redesign} redesign · ${split}% before and ${100 - split}% after`,
    stress: [copy.stress.builds[stress.build], ...(stress.on.length ? stress.on.map((key) => copy.stress.challenges[key].label) : [copy.stress.none])].join(" · "),
  }[experiment];
  const isSaved = saved[experiment] === configuration;

  function saveExperiment() {
    onSave({ id: `playground-${experiment}`, title: active.title, detail: configuration });
    setSaved((ideas) => ({ ...ideas, [experiment]: configuration }));
  }

  return (
    <section className={styles.playground} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} aria-labelledby={headingId}>
      <header className={styles.header}>
        <h2 id={headingId}>{copy.title}</h2>
        <p>{copy.intro}</p>
      </header>
      <div className={styles.experiments} role="group" aria-label={copy.examples}>
        {experimentKeys.map((key) => (
          <button key={key} type="button" aria-pressed={experiment === key} onClick={() => setSelection({ request: experimentRequest, current: key })}>
            <span aria-hidden>{experimentIcons[key]}</span>{copy.experiments[key].title}
          </button>
        ))}
      </div>

      <div className={styles.experiment}>
        <div className={styles.experimentHeader}>
          <h3>{active.title}</h3>
          <p>{active.description}</p>
        </div>
        {experiment === "design" && <DesignDemo lang={lang} design={design} onChange={setDesign} />}
        {experiment === "interaction" && (
          <InteractionDemo
            lang={lang}
            interaction={interaction}
            onChange={setInteraction}
            count={count}
            onCount={() => setCount((presses) => presses + 1)}
            enabled={enabled}
            onToggle={() => setEnabled((value) => !value)}
            expanded={expanded}
            onExpand={() => setExpanded((value) => !value)}
          />
        )}
        {experiment === "automation" && (
          <AutomationDemo lang={lang} workflow={workflow} onChange={(value) => { setWorkflow(value); setRun(0); }} run={run} onRun={() => setRun((previous) => previous + 1)} />
        )}
        {experiment === "comparison" && <ComparisonDemo lang={lang} redesign={redesign} onRedesign={setRedesign} split={split} onSplit={setSplit} />}
        {experiment === "stress" && <StressDemo lang={lang} name={name} theme={design.theme} siteStyle={siteVariables(lang, design)} stress={stress} onChange={setStress} />}
      </div>

      <footer className={styles.footer}>
        <p role="status">{isSaved ? copy.savedStatus : copy.saveHelp}</p>
        <div className={styles.footerActions}>
          <button className={styles.secondary} type="button" onClick={saveExperiment}>{isSaved ? copy.saved : copy.save}</button>
          <button className={styles.primary} type="button" onClick={() => onContact(`${copy.contextHeading(active.title)}\n${configuration}`)}>{copy.build} <span aria-hidden>{lang === "ar" ? "↖" : "↗"}</span></button>
        </div>
      </footer>
    </section>
  );
}
