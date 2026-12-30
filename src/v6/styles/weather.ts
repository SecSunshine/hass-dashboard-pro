import { css } from 'lit';

const compactStyles = css`
  .weather {
    min-height: 83px;
    padding: 13px 18px;
    border-radius: 20px;
    grid-template-columns: auto 1fr;
    column-gap: 18px;
    align-content: center;
    row-gap: 3px;
  }
  .weather .vista {
    width: 240px;
    left: auto;
    right: 0;
  }
  .now {
    grid-column: 1;
    grid-row: 1/3;
    gap: 11px;
  }
  .now strong {
    font-size: 39px;
  }
  .place {
    grid-column: 2;
    grid-row: 1;
    font-size: 13px;
  }
  .rain {
    grid-column: 2;
    grid-row: 2;
    font-size: 12px;
  }
  .arr {
    top: calc(50% - 13px);
    background: #182b4480;
  }
`;

export const weatherStyles = css`
  :host {
    display: block;
    min-width: 0;
  }
  .place {
    max-width: calc(100% - 28px);
    min-width: 0;
  }
  .place span,
  header span,
  .rain span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .rain {
    min-width: 0;
    max-width: 100%;
  }
  .desc b {
    max-width: 7em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .weather {
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    text-shadow: 0 1px 4px #15294580;
  }
  .night {
    filter: brightness(0.64) saturate(0.85);
  }
  .dusk {
    filter: hue-rotate(23deg) saturate(1.25);
  }
  .wet {
    filter: grayscale(0.55) brightness(0.83);
  }
  @media (prefers-reduced-motion: no-preference) {
    .move .cloud {
      animation: drift 12s ease-in-out infinite alternate;
    }
    .move .drops {
      animation: fall 1.3s linear infinite;
    }
    .move .snow {
      animation: fall 4s linear infinite;
    }
  }
  @keyframes drift {
    to {
      transform: translateX(18px);
    }
  }
  @keyframes fall {
    from {
      transform: translateY(-14px);
      opacity: 0;
    }
    50% {
      opacity: 1;
    }
    to {
      transform: translateY(28px);
      opacity: 0;
    }
  }
  .weather {
    box-sizing: border-box;
    display: grid;
    position: relative;
    width: 100%;
    height: 100%;
    min-width: 0;
    padding: 17px 22px;
    overflow: hidden;
    align-content: space-between;
    align-items: center;
    justify-items: start;
    isolation: isolate;
    border-radius: calc(var(--hdp-radius) + 4px);
    border: 1px solid #ffffff2b;
    background: #1b345d;
    color: #fff;
    text-align: left;
    cursor: pointer;
    font-family: inherit;
    box-shadow: var(--hdp-shadow-card);
    font-variant-numeric: tabular-nums;
  }
  .weather:hover {
    border-color: #c2dcff99;
  }
  .weather:focus-visible {
    outline: 3px solid #80baff;
    outline-offset: 2px;
  }
  .weather .vista {
    position: absolute;
    inset: 0;
    height: 100%;
    width: 100%;
    z-index: -1;
  }
  .place,
  .now,
  .desc,
  .rain,
  .arr,
  dialog header,
  dialog .obs,
  dialog .tip {
    display: flex;
    align-items: center;
  }
  .place {
    font-size: 14px;
    gap: 5px;
    font-weight: 600;
  }
  .place svg {
    width: 16px;
  }
  .now {
    gap: 15px;
  }
  .now strong {
    font-size: 54px;
    letter-spacing: -0.055em;
    line-height: 1.02;
    font-weight: 570;
  }
  .now strong span {
    font-size: 0.76em;
    vertical-align: top;
    position: relative;
    top: 1px;
  }
  .desc {
    flex-direction: column;
    align-items: start;
    font-size: 13px;
    line-height: 1.5;
    gap: 2px;
    color: #f3f8ff;
  }
  .desc b {
    font-size: 16px;
    font-weight: 560;
    color: white;
  }
  .rain {
    font-size: 12.5px;
    gap: 6px;
    color: #f3f8ff;
    font-weight: 500;
    white-space: nowrap;
  }
  .rain > svg {
    width: 15px;
    color: #9fdaff;
  }
  .arr {
    position: absolute;
    right: 13px;
    top: 12px;
    width: 26px;
    height: 26px;
    justify-content: center;
    border-radius: 50%;
    background: #22345840;
  }
  .arr svg {
    width: 16px;
  }
  @container (width > 920px) {
    :host([layout='compact']) {
      ${compactStyles}
    }
    :host([layout='floating']) {
      .weather {
        padding: 12px 16px;
        border-radius: 18px;
      }
      .rain,
      .place {
        display: none;
      }
      .now {
        gap: 9px;
      }
      .now strong {
        font-size: 32px;
      }
      .desc b {
        font-size: 14px;
      }
      .desc {
        font-size: 11px;
      }
      .arr {
        right: 3px;
        top: 3px;
        width: 20px;
        height: 20px;
      }
      .vista {
        opacity: 0.56;
      }
    }
  }
  @container (max-width:920px) {
    ${compactStyles}
  }
  @container (max-width:570px) {
    .weather {
      padding: 12px 15px;
      min-height: 92px;
      row-gap: 6px;
      column-gap: 12px;
    }
    .weather .vista {
      width: 183px;
      opacity: 1;
    }
    .now {
      grid-row: 1;
      gap: 8px;
    }
    .now strong {
      font-size: 36px;
    }
    .desc {
      font-size: 11px;
      gap: 0;
    }
    .desc b {
      font-size: 14px;
    }
    .place {
      gap: 2px;
      font-size: 12px;
    }
    .place svg {
      width: 13px;
    }
    .rain {
      grid-column: 1/3;
      font-size: 11.5px;
      gap: 4px;
      text-shadow: 0 1px 3px #1c2c4a;
    }
    .arr {
      right: 8px;
      top: 9px;
      width: 20px;
      height: 20px;
    }
  }
  @container (max-width:340px) {
    .weather .vista {
      width: 133px;
    }
    .weather {
      padding-inline: 12px;
      column-gap: 8px;
    }
    .rain {
      font-size: 11px;
    }
  }
  dialog {
    box-sizing: border-box;
    border-radius: 26px;
    background: var(--hdp-surface-card-strong, #18243a);
    backdrop-filter: blur(38px);
    color: var(--hdp-text);
    padding: 24px 26px;
    border: 1px solid var(--hdp-border-strong);
    width: min(490px, 95vw);
    max-width: 100vw;
    max-height: 92dvh;
    box-shadow: 0 30px 120px #0006;
    font-family: inherit;
    font-size: 14px;
    line-height: 1.5;
    font-variant-numeric: tabular-nums;
    overscroll-behavior: contain;
  }
  dialog::backdrop {
    background: #0209148f;
    backdrop-filter: blur(5px);
  }
  dialog header {
    gap: 6px;
    font-size: 17px;
    font-weight: 650;
  }
  dialog header small {
    font-size: 11px;
    font-weight: 500;
    color: var(--hdp-text-secondary);
    margin-left: 6px;
  }
  dialog header button {
    border: none;
    color: inherit;
    display: grid;
    place-items: center;
    margin-left: auto;
    background: var(--hdp-border);
    border-radius: 50%;
    width: 34px;
    height: 34px;
    cursor: pointer;
  }
  .obs {
    flex-wrap: wrap;
    gap: 12px;
    font-size: 14px;
    padding: 13px 0;
  }
  .obs b {
    font-size: 40px;
    letter-spacing: -2px;
    font-weight: 570;
    line-height: 1.2;
  }
  .obs span {
    font-size: 12px;
    color: var(--hdp-text-secondary);
  }
  .tip {
    gap: 7px;
    padding: 12px;
    border-radius: 12px;
    font-size: 13px;
    background: #649fff22;
  }
  dialog h3 {
    font-size: 14px;
    margin: 22px 0 10px;
  }
  .hours {
    display: flex;
    overflow: auto;
    gap: 5px;
    scrollbar-width: thin;
    padding: 0 0 8px;
    scrollbar-color: var(--hdp-border-strong) transparent;
  }
  .hours div {
    display: grid;
    justify-items: center;
    align-items: center;
    flex: 0 0 52px;
    gap: 7px;
    font-size: 12px;
    background: var(--hdp-border);
    padding: 11px 0;
    border-radius: 12px;
    color: var(--hdp-text-secondary);
  }
  .hours b {
    font-size: 14px;
    color: var(--hdp-text);
  }
  .hours em {
    font-size: 11px;
    color: var(--hdp-primary);
    font-weight: 650;
    filter: brightness(1.28);
    font-style: normal;
  }
  .hours svg,
  .days svg {
    display: block;
    color: #aac1dc;
    width: 23px;
    height: 23px;
  }
  .days div {
    display: grid;
    grid-template-columns: 1fr 1.4fr 0.6fr 2fr 0.6fr;
    gap: 10px;
    align-items: center;
    border-top: 1px solid var(--hdp-border);
    padding: 10px 0;
    font-size: 13px;
  }
  .days div span:nth-child(2) {
    display: flex;
    gap: 7px;
    align-items: center;
  }
  .days small {
    font-size: 13px;
    text-align: right;
    color: var(--hdp-text-secondary);
  }
  .days b {
    font-weight: 550;
  }
  .bar {
    position: relative;
    height: 5px;
    border-radius: 3px;
    background: var(--hdp-border-strong);
  }
  .bar i {
    position: absolute;
    height: 100%;
    border-radius: 4px;
    background: linear-gradient(90deg, #77bfff, #ffcd7a);
  }
  @media (max-width: 620px) {
    dialog {
      margin: auto 0 0;
      width: 100%;
      padding: 18px 16px 26px;
      border-radius: 24px 24px 0 0;
    }
    .obs {
      gap: 9px;
      flex-wrap: wrap;
    }
    .obs b {
      font-size: 32px;
    }
    .obs span {
      font-size: 11px;
    }
    .tip {
      font-size: 12px;
    }
    .days div {
      gap: 7px;
    }
  }

  .days div {
    grid-template-columns: 3.2em minmax(5em, 1.6fr) 2.4em minmax(1em, 2fr) 2.4em;
  }
  .days b {
    text-align: right;
  }
  .days span:nth-child(2) {
    overflow: hidden;
    white-space: nowrap;
  }
  .place svg,
  header svg,
  .days svg,
  .rain svg {
    flex-shrink: 0;
  }
  .hours span {
    height: 23px;
  }
  .hours span[title='晴'] svg {
    color: #ffc56a;
  }
  .obs span {
    white-space: nowrap;
  }
  .empty {
    color: var(--hdp-text-secondary);
  }
  @container (max-width:400px) {
    .weather {
      grid-template-columns: auto minmax(0, 1fr);
    }
    .desc b {
      max-width: 4em;
    }
    .place {
      max-width: calc(100% - 14px);
    }
  }
`;
