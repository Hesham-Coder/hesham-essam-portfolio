import Image from "next/image";
import type { RefObject } from "react";
import { withBase } from "@/lib/site";
import { filmContacts } from "./film-choreography";
import styles from "./FilmDraftWorld.module.css";

type FilmDraftWorldProps = {
  worldRef: RefObject<HTMLDivElement | null>;
  cardRef: RefObject<HTMLDivElement | null>;
  digitalRef: RefObject<HTMLDivElement | null>;
  pulseRef: RefObject<HTMLDivElement | null>;
};

function Plant({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M23 0c4-26 19-32 28-38-1 18-10 31-25 36M23 0C19-26 7-36-6-38-7-19 5-7 19-3" fill="#a5bc9e" />
      <path d="M21 0c-12-31-4-49 0-55 10 16 13 35 3 55" fill="#bdd1ad" />
      <path d="M20 0h26l-5 29H8L1 0Z" fill="#df9b83" />
      <path d="M-1 0h49v8H-1z" fill="#f2b49c" />
    </g>
  );
}

function PaperStack({ x, y, rotation }: { x: number; y: number; rotation: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation})`}>
      <path d="M0 10h54v19H0z" fill="#d49c76" />
      <path d="M0 20h54M0 25h54" />
      <path d="M0 10 13 0h53L54 10v19l12-9V0" fill="#fcf5dc" />
      <path d="M13 5h31" stroke="#997b67" />
    </g>
  );
}

const airbornePages = [
  { x: 875, y: 548, drift: -76, lift: 86, angle: -20 },
  { x: 935, y: 539, drift: -74, lift: 75, angle: 16 },
  { x: 992, y: 569, drift: 28, lift: 106, angle: -14 },
  { x: 1045, y: 572, drift: 70, lift: 98, angle: 21 },
  { x: 918, y: 583, drift: -101, lift: 67, angle: -37 },
  { x: 1082, y: 596, drift: 31, lift: 68, angle: 23 },
];

function VisitorWithFolder() {
  return (
    <>
      <path d="M-17-34h32l-3 33H3L-1-21-7 0h-10z" fill="#655774" />
      <path d="M-17-2h11v8h-19q0-6 8-8Zm20 0h10q8 0 9 8H4z" fill="#433242" />
      <path d="M-24-29v-13c0-15 10-23 24-23s22 8 23 23v13l-9 5h-29z" fill="#a892bd" />
      <path d="M-23-39q6 3 10-3v15l-10-2zm36-4q3 5 9 4v10l-9 3z" fill="#83729e" stroke="none" />
      <path d="M-9-64 0-50 9-64M-1-50v9" stroke="#645270" />
      <path d="M-5-64v-7h13v9l-7 7z" fill="#ad6a4f" />
      <path d="M-18-86q2-13 19-13 15 0 18 14l1 13Q18-55 3-55q-12 0-18-12-9 1-9-7 0-5 6-5z" fill="#bf8461" />
      <path d="M10-96q13 9 9 24Q15-58 4-56q-8 0-13-5 12 2 18-8 5-7 1-27Z" fill="#a05f4d" stroke="none" />
      <path d="M-18-74c-8-7-7-13-4-17-3-8 2-12 8-12 3-5 8-6 14-4 4-4 11-3 14 1 7-1 12 3 11 9 1 5-2 9-8 10-4 0-5-3-6-7-3 6-9 8-15 6-3 5-8 7-12 5z" fill="#3d2c40" />
      <path d="M-16-99q4-3 9-1m8-4q5-2 9 1m7 1q5 0 5 4" stroke="#936a74" strokeWidth="1.5" />
      <path d="M-9-83q3-4 8-4m8 2q4-2 7 0" strokeWidth="2.1" />
      <path d="M-9-78q4-4 8-1v3q-6 2-8-2Zm15-1q4-3 8 0l-1 3q-5 1-7-3Z" fill="#fff0db" strokeWidth="1.2" />
      <path d="M-3-79v2m15-3v2M4-76l2 4-3 1m-3 8q4-4 9-2" strokeWidth="1.6" />
      <path d="M-7-72h-4" stroke="#a45456" strokeWidth="2.2" />
      <path d="M-13-38h29l2 17h-32z" fill="#f8d18f" />
      <path d="M-12-43h20l3 6h-24z" fill="#fff1d4" />
      <path d="M-19-36q3-4 6 1l2 4q-3 5-7 1zM20-34q-3-4-6 1l-2 4q3 5 7 1z" fill="#bf8461" />
    </>
  );
}

function VisitorWithPhone() {
  return (
    <>
      <path d="M-14-33h28L17 0H6L0-20-5 0h-11z" fill="#684f5e" />
      <path d="M-16-3h11v9h-19q0-6 8-9Zm21 1h12l7 8H6z" fill="#f2e1c5" />
      <path d="M-20-31v-15q0-14 14-18H9q13 2 16 16l-4 20-8 4H-8z" fill="#689b8d" />
      <path d="M-19-36q7-1 11-6v16l-11-5zm28 11 3-17 9 5-1 9z" fill="#4d7a72" stroke="none" />
      <path d="M-8-63q6 9 17 7m-8 4v7" stroke="#e1e4bf" strokeWidth="2" />
      <path d="M-15-90q8-10 23-5 12 3 11 17l3 5-4 3q-4 13-16 12-14-1-20-15-7 0-5-6 1-4 5-4z" fill="#e7b08a" />
      <path d="M-16-69q9 7 18 7 7 0 12-3-5 7-12 7-11-1-18-11Z" fill="#c57d6a" stroke="none" />
      <path d="M-18-76q-10-4-6-15 1-12 13-14 8-7 18-1 13 0 16 14 2 9-3 11l-3-10q-12 5-22 1-5 7-13 8z" fill="#5b3543" />
      <path d="M-20-92q7-8 15-8m3-3q9 0 15 6" stroke="#b67874" strokeWidth="1.6" />
      <path d="m-6-85 6 1m9 1 6 2" strokeWidth="1.8" />
      <path d="M-7-80q4-2 8 1l-1 3q-5 1-7-4Zm15 1q4-1 7 1l-1 3q-4 0-6-4Z" fill="#fff4df" strokeWidth="1.2" />
      <path d="M-2-79v2m15-2v2m-8 10q3 1 5 0" strokeWidth="1.5" />
      <circle cx="-15" cy="-73" r="2.5" fill="#f2cd80" strokeWidth="1.4" />
      <path d="M14-47l8-8 7 9-8 9z" fill="#edd9ea" />
      <path d="m22-50 3 4" stroke="#9c759d" strokeWidth="1.5" />
      <path d="M-11-45q9 11 23 5l5-5q5-2 5 3l-4 8q-18 10-31-1" fill="#75ac9b" />
      <path d="M14-42q2-7 6-7 5 1 2 6l-4 7z" fill="#e7b08a" />
    </>
  );
}

function VisitorWithBag() {
  return (
    <>
      <path d="M-12-32h29l-1 33H7L0-17-3 1h-10z" fill="#70535d" />
      <path d="M-13-2h10v8h-20q2-6 10-8Zm19 0h10l8 8H6z" fill="#34303e" />
      <path d="M-22-33l1-14q1-13 15-18l17 1q12 5 14 19l-3 16q-16 8-44 1z" fill="#c78092" />
      <path d="M-17-47q3 12 1 21l-6-2 1-14zm24 23 5-17 10 4v8z" fill="#a95d78" stroke="none" />
      <path d="M-7-62q3 6 9 6 5 0 8-5" stroke="#f4b0a8" strokeWidth="2.5" />
      <path d="M-18-80q-11 2-13-5-5-3-3-8-1-6 7-8 5-7 12-3 1-6 8-6 4-4 10-2 8-3 12 3 9-1 13 7 6 7 1 15z" fill="#382b41" />
      <path d="M-29-92q2-4 6-3m1-3q4-5 9-2m10-7q4-2 8 0m8 1q4 0 6 4" stroke="#805a77" strokeWidth="1.5" />
      <path d="M-15-91q5-1 10-7 8 8 23 6l3 8q6-1 5 5-1 6-7 6Q13-54 0-56q-14-1-18-16-8 1-8-5 0-5 7-5z" fill="#945a48" />
      <path d="M-16-72q8 14 25 10l5-3q-5 9-14 9-11-1-16-16Z" fill="#703f39" stroke="none" />
      <path d="M-10-85q3-4 8-3m9 0q3-3 8-1" strokeWidth="2" />
      <path d="M-11-80q4-5 9-1l-1 4q-5 1-8-3Zm16-1q5-5 10-1l-1 4q-6 2-9-3Z" fill="#fff0da" strokeWidth="1.25" />
      <path d="M-5-82v3m17-4v3m-9 1 2 5-3 1" strokeWidth="1.7" />
      <path d="M-4-69q9 2 14-3-1 8-6 8-4 0-8-5Z" fill="#fff0da" strokeWidth="1.2" />
      <path d="M-23-74q-5 5 1 7m43-9q4 4-1 7" stroke="#efb87e" strokeWidth="2.5" />
      <path d="M-13-53q2 16 21 21l5-4q-17-6-19-22z" fill="#f0c579" />
      <path d="M8-36q1-5 6-5 4 0 4 6l6 3-1 14-18-1-1-13z" fill="#dcab66" />
      <path d="M5-31q9 6 18 1m-11 5h5" stroke="#986751" strokeWidth="1.65" />
    </>
  );
}

const waitingVisitors = [
  { x: 854, Art: VisitorWithFolder },
  { x: 910, Art: VisitorWithPhone },
  { x: 965, Art: VisitorWithBag },
];

function Building() {
  return (
    <svg className={styles.architecture} viewBox="0 0 1400 850" fill="none" focusable="false">
      <defs>
        <pattern id="film-draft-roof-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M0 0h32M0 0v32" stroke="#92809c" strokeOpacity=".13" />
        </pattern>
        <linearGradient id="film-draft-atrium" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fcf3dc" />
          <stop offset="1" stopColor="#f5e3ce" />
        </linearGradient>
        <linearGradient id="film-draft-floor-light" x2="0" y2="1">
          <stop stopColor="#fff5c9" />
          <stop offset="1" stopColor="#f8e5a4" stopOpacity=".17" />
        </linearGradient>
        <linearGradient id="film-draft-office-wall" x2="0" y2="1">
          <stop stopColor="#f6dfc8" />
          <stop offset="1" stopColor="#e9bc9e" />
        </linearGradient>
        <linearGradient id="film-draft-reception-wall" x2="0" y2="1">
          <stop stopColor="#ecf0df" />
          <stop offset="1" stopColor="#cfddcc" />
        </linearGradient>
        <linearGradient id="film-draft-window-light" x2="0" y2="1">
          <stop stopColor="#f2e7ea" />
          <stop offset="1" stopColor="#c5c0d8" />
        </linearGradient>
        <pattern id="film-draft-plaster" width="49" height="42" patternUnits="userSpaceOnUse">
          <path d="M6 11h2m23 9h1m-13 11h3m20 8h2" stroke="#704f67" strokeWidth=".7" strokeLinecap="round" opacity=".24" />
        </pattern>
      </defs>

      <path d="M140 728h1071l111-56 31 23-164 68H223z" fill="#ab96b0" opacity=".22" />
      <path d="M235 762h912l134-25H362z" fill="#c7b9d0" opacity=".42" />

      <g className={styles.outerLine}>
        <path d="M1188 216h56V132l-56 17z" fill="#b6a0c5" />
        <path d="M1244 132l54 25v469l-79 81V209z" fill="#b29cb9" />
        <path d="M1272 195v444m-25-430v460m-28 8 79-70" stroke="#73637d" strokeWidth="2" />
        <path d="M155 705h1064l79-79v18l-79 80H155z" fill="#ad99b4" />
        <path d="M155 705l75-54h1012l-23 54z" fill="#e6cdbb" />

        <path d="M185 204h1034v468H185z" fill="url(#film-draft-atrium)" />
        <path d="M185 207h393v198H185z" fill="#e4dfec" />
        <path d="M790 207h429v198H790z" fill="#e9dfef" />
        <path d="M185 418h397v254H185z" fill="url(#film-draft-reception-wall)" />
        <path d="M807 418h412v254H807z" fill="url(#film-draft-office-wall)" />
        <path d="M185 207h1034v465H185z" fill="url(#film-draft-plaster)" stroke="none" />
        <path d="M185 645h1034v27H185z" fill="#e9ccb3" />
        <path d="M185 670h1034v24H185z" fill="#806e8b" />
        <path d="M185 672h1034v9H185z" fill="#c0acc6" />
        <path d="M185 398h400v22H185zM798 398h421v22H798z" fill="#8a7696" />
        <path d="M185 398h400v8H185zM798 398h421v8H798z" fill="#c5b2cf" />

        <path d="M185 203h1034l79-47-1051 1z" fill="#c8b6d2" />
        <path d="M185 203h1034v15H185z" fill="#8a7396" />
        <path d="M204 184l45-37h965l-43 37z" fill="#e9dfee" />
        <path d="M204 184l45-37h965l-43 37z" fill="url(#film-draft-roof-grid)" stroke="none" />
        <path d="M204 184h967v20H204z" fill="#c3abc9" />
        <path d="M1171 184l43-37v24l-43 33z" fill="#a88eb2" />
        <path d="M183 215h16v452h-16zM1206 215h16v452h-16z" fill="#d4c3db" />
      </g>

      <g className={styles.floorLight} data-film-floor="ground" opacity="0">
        <path d="M199 421h1007v224H199z" fill="#fff4c6" fillOpacity=".36" />
        <path d="M199 421h384v218H199zm598 0h409v218H797z" fill="url(#film-draft-floor-light)" />
        <path d="M257 437h125m518 0h125" stroke="#fff9da" strokeWidth="10" strokeLinecap="round" />
        <path d="M211 651h384m230 0h368" stroke="#fff1be" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g className={styles.floorLight} data-film-floor="upper" opacity="0">
        <path d="M199 219h1007v178H199z" fill="#fff6e3" fillOpacity=".58" />
        <path d="M199 219h384v178H199zm598 0h409v178H797z" fill="url(#film-draft-floor-light)" />
        <path d="M252 233h121m521 0h126" stroke="#fff9dc" strokeWidth="10" strokeLinecap="round" />
      </g>
      <g className={styles.floorLight} data-film-floor="roof" opacity="0">
        <path d="M206 184l44-36h961l-40 36z" fill="#fbf0fb" fillOpacity=".48" />
        <path d="M207 190h962" stroke="#ffedf4" strokeWidth="6" strokeLinecap="round" />
      </g>

      <g className={styles.roomLine}>
        <path d="M217 393V235h319M222 635V443h307M826 390V236h353M832 631V442h353" stroke="#ab98aa" opacity=".45" />
        <path d="M583 244v151m212-151v151M583 427v204m213-204v204" stroke="#ae8a74" opacity=".55" />
        <path d="M200 391h380m222 0h398M200 426h379m228 0h393M201 224h998" stroke="#fff8eb" opacity=".62" />
        <path d="M204 632h369m252 0h378M201 385h371m232 0h397" stroke="#a48a97" opacity=".55" />
        <path d="M200 644h1006m-1006 14h1006m-966 0 15-14m97 14 8-14m91 14 5-14m98 14 3-14m94 14v-14m105 14-5-14m104 14-8-14m114 14-11-14m122 14-13-14" stroke="#bd927e" opacity=".52" />
        <path d="M200 686h1004m6-464v441M192 226v435" stroke="#f2dfeb" opacity=".65" />
        <path d="M226 195h926m100-28 38 16m-41 30v407" stroke="#ead9ed" opacity=".61" />
        <path d="M650 180V118m0 35h121m0-35v62" stroke="#6e5c79" />
        <path d="M268 147V91l30-16h67v72z" fill="#c4b2cc" />
        <path d="M268 91h68v56m0-56 29-16M280 103h44m-44 10h44m-44 10h44" />
        <path d="M1114 146V92m0 1h45m-43 11 30 18m-29-29 29 15" />
        <ellipse cx="1147" cy="91" rx="18" ry="5" transform="rotate(-17 1147 91)" fill="#d3c2d7" />
        <path d="M82 713v-79m-29 79v-45m42 45v-28m1258 28v-64m-19 64v-42" stroke="#a596af" opacity=".7" />
      </g>

      <g className={styles.furniture}>
        {/* The façade remains visible through both live proof inserts. */}
        <path d="M838 255h157v111H838zm184 0h157v111h-157z" fill="#ae99bc" stroke="#8a7396" />
        <path d="M845 263h143v94H845zm184 0h143v94h-143z" fill="url(#film-draft-window-light)" stroke="#967da3" />
        <path d="M916 263v94m184-94v94M845 309h143m41 0h143" stroke="#a891b2" />
        <path d="M848 269h136m48 0h136m-321 87 31-46m43 46 31-46m80 46 31-46m43 46 31-46" stroke="#fff4ee" opacity=".54" />
        <path d="M832 364h169v8H832zm184 0h169v8h-169z" fill="#ddc8dc" stroke="#8a7396" />
        <path d="M226 449h104m-91 5h78m531-5h116m-103 5h90" stroke="#fff8e1" />

        {/* The open stairs connect the two rooms without closing the middle of the shot. */}
        <path d="M568 571h23v-18h20v-18h20v-18h20v-18h20v-18h20v-18h20v-18h20v-18h20v-18h47v20h-34v16h-20v18h-20v18h-20v18h-20v18h-20v18h-20v18h-20v18h-20v18h-36z" fill="#d7b6a4" stroke="#a27e79" />
        <path d="M577 556v-57l189-162h29m-12 21v49m-42-28v61m-41-25v61m-41-24v59m-41-24v60" stroke="#a38586" opacity=".72" />
        <path d="M576 499l192-163h27" stroke="#876976" />

        {/* Management */}
        <path d="M227 267h76v86h-76z" fill="#c5bad7" />
        <path d="M234 276h62v33h-62zM234 316h62v28h-62z" fill="#f8f2ef" />
        <path d="M254 291h20m-20 38h20" />
        <path d="M314 350v-41c0-21 16-39 39-39s38 18 38 39v41" fill="#a69bbf" />
        <path d="M326 347v-21c0-14 14-24 28-24 13 0 28 10 28 24v21z" fill="#829d9e" />
        <path d="M340 296v-13c0-9 7-18 17-18 11 0 18 8 18 18v11c0 9-9 15-18 15-9 0-17-6-17-13Z" fill="#e5b28c" />
        <path d="M340 286c-1-12 4-22 17-22 11 0 19 8 18 21-8-3-14-7-17-10-5 5-10 9-18 11z" fill="#5b4b66" />
        <path d="M344 278q5-9 13-10m6 2q4 2 6 6" stroke="#ab8190" strokeWidth="1.5" />
        <path d="M344 292q4-3 9 0m7-2q4-4 9-1" stroke="#674558" strokeWidth="1.55" />
        <path d="M343 290h10v6h-7zm16-1h10l-1 6h-9zm-6 2h6" fill="#f9e1ba" stroke="#583c52" strokeWidth="1.5" />
        <path d="M350 292v1m16-2v1m-12 9q4 3 8 0" stroke="#50354c" strokeWidth="1.5" />
        <path d="m345 311 10 8 10-9m-10 9v14" stroke="#d7dad1" strokeWidth="2" />
        <path d="M372 318h9v7h-9z" fill="#f0d5aa" strokeWidth="1.5" />
        <path d="M311 343h238v18H311z" fill="#d7a887" />
        <path d="M319 361h14v36h-14zM527 361h14v36h-14z" fill="#9e776f" />
        <path d="M308 343l14-12h224l8 12z" fill="#efc9a1" />
        <path d="M392 324h38l-6 8h-42z" fill="#f7efd8" />
        <path d="M460 318h17l-3 13h-10z" fill="#d39286" />
        <path d="M476 321q8-1 7 4-1 3-7 2m-14-5h14" strokeWidth="1.5" />
        <path d="M317 352h222" stroke="#ecc6aa" strokeWidth="1.5" />

        {/* Reception */}
        <path d="M244 499h68v60h-68z" fill="#c4d0c1" />
        <path d="M251 506h54v45h-54z" fill="#eaf3e5" />
        <path d="M274 506v45m-23-22h54" stroke="#acbaae" />
        <path d="M247 552h62v8h-62z" fill="#b7c7b3" />
        <path d="M481 576v-34c0-18 11-32 29-32 17 0 29 13 29 31v35" fill="#a4b8ae" />
        <path d="M490 576v-17c0-9 8-18 20-18 11 0 20 9 20 18v17" fill="#c18f9b" />
        <path d="M497 536v-10c0-7 5-13 13-13 7 0 14 6 14 13v10c0 7-6 12-14 12-7 0-13-5-13-12z" fill="#a36f57" />
        <path d="M495 531c-1-12 4-20 15-20 10 0 14 7 15 13-9 2-16 1-19-3l-11 10z" fill="#594a60" />
        <path d="M498 521q4-7 13-7" stroke="#a4798c" strokeWidth="1.5" />
        <path d="M501 532q3-3 6-1m6-1q3-3 6 0m-15 2v2m12-3v2m-9 7q4 3 7-1" stroke="#472f42" strokeWidth="1.5" />
        <path d="M498 544q-4-4 0-8m23 7q4-3 1-7" stroke="#f4cc86" strokeWidth="2" />
        <path d="m503 550 7 7 8-7m-8 7v12" stroke="#f5d3cb" strokeWidth="1.5" />
        <path d="M276 593h274v77H276z" fill="#a1bdad" />
        <path d="M276 593h274v15H276z" fill="#7e9f92" />
        <path d="M272 592l18-17h273l-13 17z" fill="#d3e0ce" />
        <path d="M550 592l15-17v80l-15 15z" fill="#789488" />
        <path d="M292 619h240M292 651h240m-215-31v30m30-30v30m30-30v30m30-30v30m30-30v30m30-30v30m30-30v30m30-30v30" stroke="#76988b" opacity=".65" />
        <path d="M280 589h266m-260 21h254" stroke="#e2efe0" opacity=".62" />
        <path d="M447 564h42l-9 11h-42z" fill="#f7e8c5" />
        <Plant x={225} y={640} />

        {/* The two faces share the same cabinet. */}
        <path d="M678 572h92v94h-92z" fill="#a37c6d" />
        <path d="M678 572l16-12h84l-8 12z" fill="#ebbf97" />
        <path d="M770 572l8-12v94l-8 12z" fill="#b48470" />
        <path d="M686 582h76v22h-76z" fill="#d5a287" />
        <path d="M708 591h30" />
        <g className={styles.openDrawer} data-world-part="openDrawer" opacity="0">
          <path d="M680 616h86l-17 26h-92z" fill="#624a56" />
          <path d="M675 617l18-10 14 17 17-7 16 20h-67z" fill="#f9e4c6" />
          <path data-world-part="drawerLight" d="M680 616h86l-17 26h-92z" fill="#ffe198" fillOpacity=".5" stroke="#fff0b7" strokeWidth="3" opacity="0" />
          <path d="M657 641h92v30h-92z" fill="#deb095" />
          <path d="M749 641l17-25v28l-17 27z" fill="#b78472" />
          <path d="M685 651h32v7h-32z" fill="#f1d2ab" />
        </g>
        <g data-world-part="closedDrawer">
          <path d="M686 614h76v42h-76z" fill="#deb195" />
          <path d="M709 633h29" stroke="#f9ddba" strokeWidth="5" />
        </g>

        {/* The busy office where the sheet begins. */}
        <path d="M876 617h269v52H876z" fill="#af7f70" />
        <path d="M850 604l29-28h291l-25 28z" fill="#efd0a9" />
        <path d="M850 604h295v16H850z" fill="#c4937b" />
        <path d="M1145 604l25-28v15l-25 29z" fill="#936a66" />
        <path d="M870 620h20v52h-20zM1117 620h20v52h-20z" fill="#956e67" />
        <path d="M908 636h193" stroke="#8e615b" />
        <path d="M1115 575h53v9h-53z" fill="#726286" />
        <path d="M1118 575l9-23h28l11 23z" fill="#84779a" />
        <ellipse cx="1143" cy="567" rx="12" ry="4" fill="#b9a8c9" strokeWidth="1.5" />
        <path d="M1136 568h13m-12-3h11" stroke="#635074" strokeWidth="1.2" />
        <g className={styles.receiver} data-world-part="receiver">
          <path d="M1119 544c7-6 13-9 22-9 10 0 17 3 22 9l-3 11-10-1-3-7h-12l-3 7-10 1z" fill="#b5a5c7" />
        </g>
        <g data-world-part="clutter">
          <PaperStack x={861} y={578} rotation={-8} />
          <PaperStack x={1012} y={581} rotation={7} />
          <PaperStack x={1063} y={555} rotation={-8} />
        </g>
        <g data-world-part="tidyDesk" opacity="0">
          <path d="M885 586h132l-14 14H872z" fill="#aac9b8" />
          <path d="M923 538h76v45h-76z" fill="#f5f5dd" />
          <path d="M930 546h62v28h-62z" fill="#a5c6b9" />
          <path d="M938 560l6 6 10-12m10 5h20" stroke="#3e7768" strokeWidth="3" />
          <path d="M950 584h23l5 8h-33z" fill="#6b8d84" />
          <path d="M1048 589h43l7-10h-43z" fill="#a4bdaf" />
        </g>
        <path d="M1175 469h-79v18h79z" fill="#c79e8d" />
        <path d="M1175 469l12-11h-78l-13 11z" fill="#ebbd9e" />
        <path d="M1110 430h17v28h-17z" fill="#bac6aa" />
        <path d="M1127 431h17v27h-17z" fill="#ded1bd" />
        <path d="M1144 429l13-5 13 31-11 4z" fill="#c7a9b8" />
        <path d="M1115 436h8m-8 14h8m8-13h8m-8 13h8m9-15 8-3m-4 15 8-3" stroke="#765966" strokeWidth="1.5" opacity=".72" />
        <path d="M1180 497h9m-5-5v10" stroke="#fff0cf" />
        <Plant x={118} y={684} />
      </g>

      <g className={styles.visitors} data-world-part="visitors" data-film-prop="waiting-visitors">
        {waitingVisitors.map(({ x, Art }, index) => (
          <g key={x} data-waiting-visitor={index} transform={`translate(${x} 652)`}>
            <ellipse cx="0" cy="7" rx="27" ry="6" fill="#714e67" opacity=".25" stroke="none" />
            <Art />
          </g>
        ))}
      </g>

      <g className={styles.deskActivity}>
        <g data-world-part="ringInner" opacity="0">
          <path d="M1106 542q-10-16 5-27m57 27q10-16-5-27" />
        </g>
        <g data-world-part="ringOuter" opacity="0">
          <path d="M1096 546q-15-25 6-43m73 43q15-25-6-43" />
        </g>
        {airbornePages.map((page, index) => (
          <g key={page.x} data-flight-paper={index} opacity="0">
            <path d="M-24-14H17l10 9v25h-51z" fill={index % 2 ? "#f9d6b2" : "#fff2d2"} stroke="#846d72" strokeWidth="2" />
            <path d="M17-14v9h10m-43 0H6m-22 7h32m-32 7H9" stroke="#ac887c" strokeWidth="2" />
          </g>
        ))}
      </g>

      <g className={styles.roomLine} stroke="#a292ad">
        <path d="M109 217h24m-12-12v24M1014 100h24m-12-12v24M1316 303h18m-9-9v18" />
        <path d="M344 776h83m519 0h47m-413-13h254" opacity=".5" />
      </g>
    </svg>
  );
}

type SymbolName = "check" | "calendar" | "send" | "person" | "inbox" | "clock" | "bell" | "heart" | "lock";

const symbolPath: Record<SymbolName, string> = {
  check: "m5 12 5 5L20 7",
  calendar: "M4 6h16v14H4zM8 3v5m8-5v5M4 11h16m-12 4h3m3 0h2",
  send: "m4 11 16-7-5 16-4-7-7-2Zm7 2 9-9",
  person: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 6 0 0 1 16 0v2",
  inbox: "M3 13l4-7h10l4 7v6H3zM3 13h5l2 3h4l2-3h5",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2",
  bell: "M5 17h14l-2-4v-2a5 5 0 0 0-10 0v2ZM10 20h4",
  heart: "M12 20C8 17 4 13 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 4-4 8-8 11Z",
  lock: "M6 10h12v10H6zM9 10V7a3 3 0 0 1 6 0v3m-3 4v2",
};

function Symbol({ name }: { name: SymbolName }) {
  return <svg viewBox="0 0 24 24" focusable="false"><path d={symbolPath[name]} /></svg>;
}

function BookingQueue() {
  return (
    <div className={styles.bookingQueue} data-film-prop="booking-queue" data-world-part="queue" dir="rtl">
      <strong data-world-part="queueTitle">طلبات حجز</strong>
      <div className={styles.ticketStack}>
        {Array.from({ length: 4 }, (_, index) => (
          <span key={index} className={styles.ticket} data-queue-ticket={index}>
            <Symbol name="calendar" /><i /><i />
          </span>
        ))}
      </div>
    </div>
  );
}

function PatientPhone() {
  return (
    <div className={`${styles.phone} ${styles.patientPhone}`} data-world-part="patientPhone" data-film-prop="patient-phone" dir="rtl">
      <div className={styles.phoneScreen}>
        <header className={styles.phoneHeader}><Symbol name="person" /> المريض</header>
        <div className={`${styles.patientPanel} ${styles.bookingPanel}`} data-world-part="patientBooking">
          <strong>احجز موعد</strong>
          <div className={styles.choice}><Symbol name="calendar" /> الأحد صباحًا</div>
          <div className={styles.action} data-world-part="sendButton">
            إرسال الطلب<div className={`${styles.tap} ${styles.tapLeft}`} data-world-part="patientTap" data-film-anchor="send" />
          </div>
        </div>
        <div className={`${styles.patientPanel} ${styles.patientResult}`} data-world-part="patientSent">
          <div className={styles.resultIcon}><Symbol name="send" /></div>
          <strong>الطلب اتبعت</strong>
          <span>مستني تأكيد</span>
        </div>
        <div className={`${styles.patientPanel} ${styles.patientResult}`} data-world-part="patientConfirmed">
          <div className={styles.resultIcon}><Symbol name="check" /></div>
          <strong>حجزك اتأكد</strong>
          <span>الأحد صباحًا</span>
        </div>
        <div className={`${styles.patientPanel} ${styles.patientResult}`} data-world-part="patientUpdated">
          <div className={styles.resultIcon}><Symbol name="bell" /></div>
          <strong>ميعادك اتغيّر</strong>
          <span data-world-part="appointmentDay" data-film-anchor="appointmentPoint">الاثنين مساءً</span>
        </div>
      </div>
    </div>
  );
}

function ReceptionTablet() {
  return (
    <div className={styles.receptionTablet} data-world-part="reception" data-film-prop="reception" dir="rtl">
      <header><Symbol name="inbox" /> الاستقبال</header>
      <div className={styles.receptionPanel} data-world-part="receptionIdle">
        <span>في انتظار الطلبات</span>
      </div>
      <div className={styles.receptionPanel} data-world-part="receptionWaiting">
        <strong>طلب حجز جديد</strong>
        <div className={styles.action} data-world-part="confirmButton">
          تأكيد الموعد<div className={styles.tap} data-world-part="receptionTap" data-film-anchor="confirm" />
        </div>
      </div>
      <div className={styles.receptionPanel} data-world-part="receptionConfirmed">
        <strong><Symbol name="check" /> الموعد اتأكد</strong>
        <span>التأكيد للمريض</span>
      </div>
    </div>
  );
}

function ManagerPhone() {
  return (
    <div className={`${styles.phone} ${styles.managerPhone}`} data-world-part="managerPhone" data-film-prop="manager-phone" data-film-anchor="managerSeat" dir="rtl">
      <div className={styles.phoneScreen}>
        <header className={styles.phoneHeader}><Symbol name="inbox" /> المتابعة</header>
        <div className={styles.managerRows}>
          <div data-world-part="managerDone"><Symbol name="check" /> مواعيد اتأكدت</div>
          <div data-world-part="managerWaiting"><Symbol name="clock" /> طلبات مستنية</div>
          <div data-world-part="managerAssignee" data-film-anchor="managerOwner"><Symbol name="person" /> عند الاستقبال</div>
        </div>
      </div>
    </div>
  );
}

function RoofSign() {
  return (
    <div className={styles.roofSign} data-world-part="roofSign" data-film-prop="business-types" dir="rtl">
      <span data-world-part="signClinic" data-film-anchor="signClinic"><svg viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></svg>عيادة</span>
      <span data-world-part="signCenter" data-film-anchor="signCenter"><svg viewBox="0 0 24 24"><path d="M4 21V9h7V4h9v17H4zm4-8h1m-1 4h1m6-9h1m-1 5h1m-1 4h1" /></svg>مركز</span>
      <span data-world-part="signLab" data-film-anchor="signLab"><svg viewBox="0 0 24 24"><path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8" /></svg>معمل</span>
      <span data-world-part="signCompany" data-film-anchor="signCompany"><svg viewBox="0 0 24 24"><path d="M3 8h18v12H3zM8 8V5h8v3m-13 4 9 3 9-3m-10 2h2v2h-2z" /></svg>شركة</span>
    </div>
  );
}

function ProofWindow({ project, title }: { project: "cancer-center" | "caper-egypt"; title: string }) {
  const medicalCenter = project === "cancer-center";
  return (
    <figure className={styles.proof} data-world-part={project} data-film-prop={project} data-project={project} dir="rtl">
      <figcaption lang={medicalCenter ? "ar" : "en"}>{title}</figcaption>
      <div className={styles.proofGlass} data-world-part={`${project}Glass`} data-film-anchor={medicalCenter ? "centerPoint" : "caperPoint"}>
        <Image
          src={withBase(`/images/projects/auto/${project}-desktop.jpg`)}
          alt=""
          fill
          sizes="220px"
          loading="eager"
        />
      </div>
      <div className={styles.proofFeatures}>
        {medicalCenter ? <><span><Symbol name="calendar" /> حجز موعد</span><span><Symbol name="bell" /> التواصل</span></> : <><span data-world-part="caperHealth" data-film-anchor="caperHeart"><Symbol name="heart" /> توعية صحية</span><span><Symbol name="lock" /> وصول حسب الدور</span></>}
      </div>
    </figure>
  );
}

function BookingCard({ cardRef, digitalRef }: Pick<FilmDraftWorldProps, "cardRef" | "digitalRef">) {
  return (
    <div className={styles.card} ref={cardRef} data-world-part="heroCard" data-film-prop="hero-card" dir="rtl">
      <svg className={styles.cardArt} viewBox="0 0 234 146" fill="none">
        <defs>
          <linearGradient id="film-draft-paper" x2="0" y2="1">
            <stop stopColor="#fff7db" />
            <stop offset="1" stopColor="#f5dfa9" />
          </linearGradient>
          <linearGradient id="film-draft-booking" x2="0" y2="1">
            <stop stopColor="#f4f9e9" />
            <stop offset="1" stopColor="#d5efdf" />
          </linearGradient>
        </defs>
        <path d="M14 8h182l36 31v96a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8Z" fill="#594454" />
        <path d="M12 3h185l34 31v100a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8V11a8 8 0 0 1 8-8Z" fill="url(#film-draft-paper)" stroke="#604e58" strokeWidth="2.5" />
        <path d="M197 3v22a9 9 0 0 0 9 9h25" fill="#eec18a" stroke="#604e58" strokeWidth="2.5" />
        <path d="M14 54q84-3 207 0M17 131h199" stroke="#d7b37c" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M116 81c28-4 52 2 88-3m-91 17c21-5 65 1 93-4m-70 20c17-3 42 1 66-5" stroke="#a68466" strokeWidth="3" strokeLinecap="round" />
        <path d="M38 90c11-14 23 4 33-6m-31 26c12 6 15-14 24-5 5 6 15-6 23-5" stroke="#a97066" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <div className={styles.digital} ref={digitalRef}>
        <svg className={styles.cardArt} viewBox="0 0 234 146" fill="none">
          <path d="M12 3h185l34 31v100a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8V11a8 8 0 0 1 8-8Z" fill="url(#film-draft-booking)" stroke="#235b54" strokeWidth="2.5" />
          <path d="M197 3v22a9 9 0 0 0 9 9h25" fill="#a0cfb9" stroke="#235b54" strokeWidth="2.5" />
          <path d="M14 54h207" stroke="#afd0bf" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M117 81h88m-67 13h67" stroke="#76a89c" strokeWidth="3" strokeLinecap="round" />
          <rect x="22" y="77" width="52" height="48" rx="10" fill="#acd6c6" />
          <path className={styles.pending} d="M36 100h23" stroke="#235b54" strokeWidth="4" strokeLinecap="round" />
          <path className={styles.confirmed} d="M36 101l8 8 15-16" stroke="#235b54" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className={styles.cardStatus}><strong className={styles.pending}>مستني تأكيد</strong><strong className={styles.confirmed}>مؤكّد</strong></div>
      </div>
      <div className={styles.cardTitle}><strong>طلب حجز</strong></div>
    </div>
  );
}

type SceneElement = HTMLElement | SVGElement;

const worldElements = new WeakMap<HTMLDivElement, {
  parts: Map<string, SceneElement>;
  papers: NodeListOf<SVGGElement>;
  visitors: NodeListOf<SVGGElement>;
  tickets: NodeListOf<HTMLElement>;
  floors: NodeListOf<SVGGElement>;
}>();

function getWorldElements(world: HTMLDivElement) {
  const cached = worldElements.get(world);
  if (cached) return cached;

  const elements = {
    parts: new Map(Array.from(world.querySelectorAll<SceneElement>("[data-world-part]"),
      (element) => [element.dataset.worldPart ?? "", element] as const)),
    papers: world.querySelectorAll<SVGGElement>("[data-flight-paper]"),
    visitors: world.querySelectorAll<SVGGElement>("[data-waiting-visitor]"),
    tickets: world.querySelectorAll<HTMLElement>("[data-queue-ticket]"),
    floors: world.querySelectorAll<SVGGElement>("[data-film-floor]"),
  };
  worldElements.set(world, elements);
  return elements;
}

function fade(at: number, from: number, to: number) {
  if (at <= from) return 0;
  if (at >= to) return 1;
  const t = (at - from) / (to - from);
  return t * t * (3 - 2 * t);
}

export function bookingCardOpacityAt(seconds: number) {
  const { digitize, send, receive } = filmContacts;
  return 1 - Math.max(
    fade(seconds, digitize + 2.65, digitize + 3.22) * (1 - fade(seconds, send, send + .37)),
    fade(seconds, receive, receive + .35),
  );
}

function paintOpacity(element: SceneElement | undefined, opacity: number) {
  if (!element) return;
  const value = String(Math.round(opacity * 1000) / 1000);
  if (element.style.opacity !== value) element.style.opacity = value;
}

function paintTransform(element: SceneElement | undefined, transform: string) {
  if (element && element.style.transform !== transform) element.style.transform = transform;
}

export function paintFilmDraftWorld(world: HTMLDivElement | null, seconds: number, portrait: boolean, reduced: boolean, scale = 1, shallow = false) {
  if (!world) return;

  const { parts, papers, tickets, visitors, floors } = getWorldElements(world);
  const show = (name: string, opacity: number) => paintOpacity(parts.get(name), opacity);
  const shift = (name: string, transform: string) => paintTransform(parts.get(name), transform);
  const rise = (start: number, end: number) => fade(seconds, start, end);
  const during = (enter: number, entered: number, exit: number, exited: number) => rise(enter, entered) * (1 - rise(exit, exited));
  const happened = (at: number) => Number(seconds >= at);
  const response = (at: number, duration: number) => happened(at) * (1 - rise(at, at + duration));
  const react = (name: string, amount: number) => {
    const element = parts.get(name);
    const value = amount.toFixed(3);
    if (element && element.style.getPropertyValue("--world-reaction") !== value) {
      element.style.setProperty("--world-reaction", value);
    }
  };
  const {
    catchPaper, ring: firstRing, drawerArrival, drawerLook, liftPaper, digitize,
    send, receive, confirm, confirmedOnPhone, appointmentAlert, appointmentPoint,
    managerSeat, managerOwner, signClinic, signCenter, signLab, signCompany,
    centerPoint, caperHeart, caperPoint,
  } = filmContacts;
  const compact = String(scale * 21 < 12);
  if (world.dataset.worldCompact !== compact) world.dataset.worldCompact = compact;
  const layout = String(portrait);
  if (world.dataset.worldPortrait !== layout) world.dataset.worldPortrait = layout;

  const cleaning = rise(digitize, digitize + 1.15);
  const ringEnvelope = happened(firstRing) * (1 - rise(firstRing + 5, firstRing + 7));
  const ringPhase = seconds - firstRing;
  const ring = ringEnvelope * (reduced ? .7 : Math.pow(Math.max(0, Math.cos(ringPhase * 4.5)), 2));
  show("ringInner", ringEnvelope * .13 + ring * .87);
  show("ringOuter", ring);
  const shake = reduced ? 0 : Math.sin(ringPhase * 45) * ring;
  shift("receiver", reduced ? "none" : `translateY(${(-5 * ring).toFixed(1)}px) rotate(${(12 * shake).toFixed(1)}deg)`);
  show("clutter", 1 - cleaning);
  show("tidyDesk", cleaning);
  const drawerOpen = happened(drawerArrival) * (1 - rise(liftPaper + .55, liftPaper + 1.4));
  const drawerTravel = response(drawerArrival, .24);
  const drawerClosed = Math.max(1 - drawerOpen, drawerTravel * .55);
  show("openDrawer", drawerOpen);
  show("drawerLight", .22 * response(drawerArrival, .6) + .85 * response(drawerLook, 2.2));
  shift("openDrawer", reduced ? "none" : `translate(${(17 * drawerTravel).toFixed(2)}px, ${(-19 * drawerTravel).toFixed(2)}px)`);
  show("closedDrawer", drawerClosed);
  show("queue", 1 - rise(firstRing + 5.7, firstRing + 7.3));
  show("queueTitle", rise(firstRing - .12, firstRing + .25));
  show("visitors", 1 - cleaning);

  visitors.forEach((visitor, index) => {
    const delay = (2 - index) * .45;
    const enter = firstRing + delay;
    const advance = rise(enter, enter + .85) * 15 + rise(enter + 1, enter + 1.9) * 17;
    const lift = reduced ? 0 : Math.sin(advance / 5) * 3;
    const x = waitingVisitors[index].x + advance;
    paintTransform(visitor, `translate(${x.toFixed(1)}px, ${(652 - lift).toFixed(1)}px)`);
  });

  tickets.forEach((ticket, index) => {
    const enter = firstRing + (index - 1) * .58;
    const arrives = index === 0 ? 1 : .36 * happened(enter) + .64 * rise(enter, enter + .36);
    const depth = index - 1;
    const lift = reduced ? 0 : (1 - arrives) * 42;
    paintOpacity(ticket, arrives);
    paintTransform(ticket, `translate(${depth * 14}px, ${(index * 8 - lift).toFixed(2)}px) rotate(${index % 2 ? -5 - index : 5 + index}deg)`);
  });

  papers.forEach((paper, index) => {
    const page = airbornePages[index];
    const phase = reduced ? .42 + index * .045 : (seconds / 2.8 + index * .173 + .28) % 1;
    const flight = Math.sin(phase * Math.PI);
    const x = page.x + page.drift * phase;
    const y = page.y - flight * page.lift;
    const angle = page.angle + 63 * phase - 30;
    paintOpacity(paper, (1 - rise(catchPaper, catchPaper + 1.4)) * fade(phase, 0, .16) * (1 - fade(phase, .81, 1)));
    paintTransform(paper, `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${angle.toFixed(1)}deg)`);
  });

  const floorContacts = [digitize, managerSeat, signClinic];
  floors.forEach((floor, index) => {
    const at = floorContacts[index];
    paintOpacity(floor, .3 * happened(at) + .7 * rise(at, at + .85));
  });

  // The patient's case, header and appointment stay on the same handset through the return trip.
  const phoneAppears = rise(digitize + 3.22, digitize + 3.75);
  const sent = rise(send + .08, send + .37);
  const confirmed = happened(confirmedOnPhone);
  const updated = happened(appointmentAlert);
  const tabletFocus = during(shallow ? receive : confirm - .84, shallow ? receive + .44 : confirm - .3, confirm + .55, confirmedOnPhone - .16);
  show("patientPhone", phoneAppears * (1 - tabletFocus) * (1 - rise(managerSeat - 1.9, managerSeat - 1.1)));
  shift("patientPhone", reduced ? "none" : `translateY(${((1 - phoneAppears) * 14).toFixed(2)}px)`);
  show("patientBooking", 1 - sent);
  show("patientSent", sent * (1 - confirmed));
  show("patientConfirmed", confirmed * (1 - updated));
  show("patientUpdated", updated);
  show("heroCard", bookingCardOpacityAt(seconds));
  react("patientPhone", Math.max(response(confirmedOnPhone, .65), response(appointmentAlert, .5)));
  react("appointmentDay", response(appointmentPoint, 1.25));
  const confirmedValue = happened(confirm).toFixed(3);
  if (world.style.getPropertyValue("--film-confirmed") !== confirmedValue) {
    world.style.setProperty("--film-confirmed", confirmedValue);
  }

  const tabletAppears = during(send + 1.65, send + 2.55, confirmedOnPhone - .15, confirmedOnPhone + .75);
  const tabletConfirmed = rise(confirm + .1, confirm + .37);
  const arrived = happened(receive);
  show("reception", tabletAppears);
  show("receptionIdle", 1 - arrived);
  show("receptionWaiting", arrived * (1 - tabletConfirmed));
  show("receptionConfirmed", tabletConfirmed);
  react("reception", Math.max(response(receive, .75), response(confirm, .55)));
  show("requestRoute", during(send + .25, send + 1.65, receive, receive + .35));
  show("confirmRoute", happened(confirm) * (1 - rise(confirmedOnPhone, confirmedOnPhone + .35)));

  const taps = [
    { name: "patientTap", button: "sendButton", at: send },
    { name: "receptionTap", button: "confirmButton", at: confirm },
  ];
  for (const { name, button, at } of taps) {
    show(name, response(at, .34));
    shift(name, reduced ? "none" : `scale(${(1 + rise(at, at + .34) * .7).toFixed(2)})`);
    shift(button, reduced ? "none" : `translateY(${(2 * response(at, .29)).toFixed(2)}px)`);
    react(button, response(at, .34));
  }

  show("managerPhone", during(managerSeat - 1.65, managerSeat - 1, signClinic - 1.2, signClinic - .65));
  show("managerDone", happened(managerSeat));
  show("managerWaiting", happened(managerSeat));
  show("managerAssignee", happened(managerOwner));
  react("managerPhone", response(managerSeat, .6));
  react("managerAssignee", response(managerOwner, 1.1));

  show("roofSign", during(signClinic - .95, signClinic - .65, signCompany + .35, centerPoint - .7));
  const signs = { signClinic, signCenter, signLab, signCompany };
  for (const [name, at] of Object.entries(signs)) {
    const settle = response(at, .29);
    show(name, happened(at));
    shift(name, reduced ? "none" : `translateY(${(settle * 6).toFixed(2)}px)`);
    react(name, response(at, .55));
  }

  show("cancer-center", during(signCompany + .25, centerPoint - .55, caperHeart - 1.05, caperHeart - .15));
  show("caper-egypt", during(caperHeart - 1.7, caperHeart - .45, caperPoint + 1.35, caperPoint + 2.2));
  react("cancer-centerGlass", response(centerPoint, 1.8));
  react("caperHealth", response(caperHeart, 1.55));
  react("caper-egyptGlass", response(caperPoint, 1.35));
}

export function FilmDraftWorld({ worldRef, cardRef, digitalRef, pulseRef }: FilmDraftWorldProps) {
  return (
    <div className={styles.world} ref={worldRef} aria-hidden="true" lang="ar" data-film-world>
      <div className={styles.bleed} />
      <Building />
      <RoofSign />
      <BookingQueue />
      <ProofWindow project="cancer-center" title="المركز الطبي المتكامل" />
      <ProofWindow project="caper-egypt" title="CAPER Egypt" />
      <div className={styles.pulse} ref={pulseRef}>
        <svg className={styles.pulseArt} viewBox="0 0 460 460" fill="none">
          <circle cx="230" cy="230" r="223" fill="#a4e4cb" fillOpacity=".18" stroke="#70b9ac" strokeWidth="2" />
          <circle cx="230" cy="230" r="193" stroke="#82c7b3" strokeWidth="3" strokeOpacity=".6" />
          <path d="M27 230h37m332 0h37M230 27v37m0 332v37" stroke="#569d91" strokeWidth="4" strokeLinecap="round" />
          <path d="M102 92v24m-12-12h24m253 242v24m-12-12h24M346 97v12m-6-6h12m-218 257v12m-6-6h12" stroke="#569d91" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
      <svg className={`${styles.architecture} ${styles.route}`} viewBox="0 0 1400 850" focusable="false">
        <path data-world-part="requestRoute" d="M565 543h-43m14-13-14 13 14 13" />
        <path data-world-part="confirmRoute" d="M520 543h44m-14-13 14 13-14 13" />
      </svg>
      <PatientPhone />
      <ReceptionTablet />
      <ManagerPhone />
      <BookingCard cardRef={cardRef} digitalRef={digitalRef} />
    </div>
  );
}

export default FilmDraftWorld;
