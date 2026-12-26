import { Container, Heading, Section } from '@/components/ui/Primitives';
import { heading, intro, scene, layers, check } from '@/config/content/S15';
import styles from './S15.module.css';

export default function S15() {
  return (
    <Section id="s15">
      <Container className={styles.grid}>
        <svg
          className={styles.scene}
          viewBox="0 0 640 490"
          role="img"
          aria-label={scene}
          stroke="var(--ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        >
          <defs>
            <pattern id="bubbles15" patternUnits="userSpaceOnUse" width="21" height="21">
              <rect width="21" height="21" stroke="none" fill="var(--milk)" />
              <circle cx="10" cy="10" r="8" fill="var(--paper)" strokeWidth="1.3" />
            </pattern>
            <g id="paper15" fill="var(--cardboard)">
              <path d="M142 84l58 6 24-12 52 19 43-16 31 16 31-20 47 17 51-12 22 58-26 20 24 31-21 39-48-28 2-36-44 4-49-33-52 28-37-23-33 42-46-21-26 28 11-68Z" />
              <path
                d="M148 91l28 44 24-45 18 42 58-35 11 68m32-84 20 56 42-60 12 49 35-32 4 72 47-84m-4 78-43 6m-215 18 1-52-47 31"
                fill="none"
                strokeWidth="2"
              />
            </g>
          </defs>
          <g fill="var(--cardboard)">
            <path d="M121 67L165 7H475L519 67 630 110V380L519 423 475 483H165L121 423 10 380V110Z" />
            <path d="M121 67H519V423H121Z" fill="color-mix(in srgb,var(--ink) 24%,var(--cardboard))" />
            <path d="M121 67l20 20h358l20-20m-20 20v316l20 20m-20-20H141l-20 20m20-20V87" fill="none" />
          </g>
          <g>
            <use href="#paper15" />
            <g transform="rotate(180 320 245)">
              <use href="#paper15" />
            </g>
            <path
              d="M149 177l42-18 25 49-18 22 16 29-8 71-55-5 12-48-19-41 24-18zM144 236l54-6-35 47 43 53"
              fill="var(--cardboard)"
            />
            <path
              d="M465 189l34 19-16 35 15 38-20 57-40-26 12-65zM483 243l-40 56 35 39"
              fill="var(--cardboard)"
            />
          </g>
          <g>
            <path
              d="M358 203H399a42 42 0 0 1 0 84H358v-20h41a22 22 0 0 0 0-44H358Z"
              fill="var(--orange)"
            />
            <circle cx="285" cy="245" r="94" fill="var(--orange)" />
            <circle cx="285" cy="245" r="82" fill="var(--paper)" />
            <path
              d="M215 260a72 72 0 0 1 95-83"
              fill="none"
              stroke="var(--line)"
              strokeWidth="10"
              strokeLinecap="round"
            />
          </g>
          <g>
            <path d="M376 184h26a61 61 0 0 1 0 122h-26Q398 245 376 184Z" fill="url(#bubbles15)" />
          </g>
          <g fill="url(#bubbles15)">
            <path d="M285 116a129 129 0 0 0 0 258v-34a95 95 0 0 1 0-190Z" />
            <path d="M285 116a129 129 0 0 1 0 258v-34a95 95 0 0 0 0-190Z" />
          </g>
        </svg>
        <div>
          <Heading level={2}>{heading}</Heading>
          <p>{intro}</p>
          <dl>
            {layers.map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          <p>{check}</p>
        </div>
      </Container>
    </Section>
  );
}
