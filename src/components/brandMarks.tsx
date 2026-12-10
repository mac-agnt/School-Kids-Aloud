import type { ReactNode } from "react";

/* The real marks of the tools Pulse connects to, in their own colours, so a connector looks like
   the app it connects. Each is the owner's logo, used only to name that product.
   Sources: the "logos" set (gilbarbara/logos, CC0), Simple Icons (CC0) and svgl.app (SharePoint, Outlook).
   Generated, so add a tool
   by adding an entry of the same shape: its viewBox, the tile colour its app icon sits on, and its
   drawing. Keys are the tool's name in lower case with no spaces. */
/* `body` takes a prefix for its gradient ids, so two copies of one logo on a page never share an id. */
export type Mark = { name: string; viewBox: string; tile: string; body: (p: string) => ReactNode };

export const MARKS: Record<string, Mark> = {
  sharepoint: {
    name: "Microsoft SharePoint",
    viewBox: "0 0 450 500",
    tile: "#fff",
    body: (p) => <g dangerouslySetInnerHTML={{ __html: "<defs><radialGradient id=\"b\" cx=\"-777.14\" cy=\"770.84\" r=\".9\" fx=\"-777.14\" fy=\"770.84\" gradientTransform=\"matrix(-98.02204 -236.87999 -426.55553 175.97802 252868.13 -319393.72)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".29\" stop-color=\"#003b5d\"/><stop offset=\".61\" stop-color=\"#004a6c\" stop-opacity=\".69\"/><stop offset=\".97\" stop-color=\"#006f94\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"c\" cx=\"-785.23\" cy=\"766.9\" r=\".9\" fx=\"-785.23\" fy=\"766.9\" gradientTransform=\"matrix(-81.36865 -200.4872 -360.58286 145.8959 212855.73 -269057.38)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".26\" stop-color=\"#002a42\"/><stop offset=\".61\" stop-color=\"#004261\" stop-opacity=\".69\"/><stop offset=\".97\" stop-color=\"#006f94\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"d\" cx=\"-739.84\" cy=\"872.71\" r=\".9\" fx=\"-739.84\" fy=\"872.71\" gradientTransform=\"matrix(-102.53313 149.24243 149.46801 102.38138 -206024.5 21094.22)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#78edff\"/><stop offset=\"1\" stop-color=\"#2ccfca\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"f\" cx=\"-746.38\" cy=\"743.75\" r=\".9\" fx=\"-746.38\" fy=\"743.75\" gradientTransform=\"matrix(56.60729 -162.28035 -292.83982 -101.83188 260296.26 -45019.25)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#003b5d\"/><stop offset=\".49\" stop-color=\"#004c6c\" stop-opacity=\".72\"/><stop offset=\".97\" stop-color=\"#007a86\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"g\" cx=\"-741.46\" cy=\"888.91\" r=\".9\" fx=\"-741.46\" fy=\"888.91\" gradientTransform=\"matrix(-85.44333 124.36732 124.55255 85.31498 -173675.69 16546.9)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#78edff\"/><stop offset=\"1\" stop-color=\"#2ccfca\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"j\" cx=\"-686.6\" cy=\"804.18\" r=\".9\" fx=\"-686.6\" fy=\"804.18\" gradientTransform=\"matrix(222.887 222.57601 222.92613 -222.53738 -26208.17 332025.54)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".06\" stop-color=\"#00b6bd\"/><stop offset=\".89\" stop-color=\"#00495c\"/></radialGradient><radialGradient id=\"k\" cx=\"-686.07\" cy=\"864.41\" r=\".9\" fx=\"-686.07\" fy=\"864.41\" gradientTransform=\"matrix(0 155.79 177.62 0 -153439.14 107241.64)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".57\" stop-color=\"#1e8581\" stop-opacity=\"0\"/><stop offset=\".97\" stop-color=\"#1ecbe6\"/></radialGradient><linearGradient id=\"a\" x1=\"92.18\" x2=\"292.29\" y1=\"477.48\" y2=\"214.84\" gradientTransform=\"matrix(1 0 0 -1 0 502)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#00e3df\"/><stop offset=\".41\" stop-color=\"#0097a8\"/><stop offset=\"1\" stop-color=\"#007791\"/></linearGradient><linearGradient id=\"e\" x1=\"245.14\" x2=\"411.9\" y1=\"331.57\" y2=\"112.7\" gradientTransform=\"matrix(1 0 0 -1 0 502)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#00e3df\"/><stop offset=\".48\" stop-color=\"#00a2b8\"/><stop offset=\".95\" stop-color=\"#00637c\"/></linearGradient><linearGradient id=\"h\" x1=\"153.42\" x2=\"259.71\" y1=\"214.53\" y2=\"1.97\" gradientTransform=\"matrix(1 0 0 -1 0 502)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".05\" stop-color=\"#75fff6\"/><stop offset=\".51\" stop-color=\"#00c7d1\"/><stop offset=\".96\" stop-color=\"#0096ad\"/></linearGradient><linearGradient id=\"i\" x1=\"292.44\" x2=\"235.63\" y1=\"-12.27\" y2=\"67.45\" gradientTransform=\"matrix(1 0 0 -1 0 502)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".26\" stop-color=\"#0e5a5d\"/><stop offset=\".54\" stop-color=\"#126c6b\" stop-opacity=\".69\"/><stop offset=\".97\" stop-color=\"#1c948a\" stop-opacity=\"0\"/></linearGradient></defs><path d=\"M187.79 300c82.97 0 150.23-67.16 150.23-150S270.75 0 187.79 0 37.56 67.16 37.56 150s67.26 150 150.23 150Z\" style=\"fill:url(#a)\"/><path d=\"M187.79 300c82.97 0 150.23-67.16 150.23-150S270.75 0 187.79 0 37.56 67.16 37.56 150s67.26 150 150.23 150Z\" style=\"fill:url(#b);fill-opacity:.2\"/><path d=\"M187.79 300c82.97 0 150.23-67.16 150.23-150S270.75 0 187.79 0 37.56 67.16 37.56 150s67.26 150 150.23 150Z\" style=\"fill:url(#c);fill-opacity:.31\"/><path d=\"M187.79 300c82.97 0 150.23-67.16 150.23-150S270.75 0 187.79 0 37.56 67.16 37.56 150s67.26 150 150.23 150Z\" style=\"fill:url(#d);fill-opacity:.7\"/><path d=\"M324.81 400C393.95 400 450 344.04 450 275s-56.05-125-125.19-125-125.19 55.96-125.19 125 56.05 125 125.19 125Z\" style=\"fill:url(#e)\"/><path d=\"M324.81 400C393.95 400 450 344.04 450 275s-56.05-125-125.19-125-125.19 55.96-125.19 125 56.05 125 125.19 125Z\" style=\"fill:url(#f);fill-opacity:.5\"/><path d=\"M324.81 400C393.95 400 450 344.04 450 275s-56.05-125-125.19-125-125.19 55.96-125.19 125 56.05 125 125.19 125Z\" style=\"fill-opacity:.7;fill:url(#g)\"/><path d=\"M206.56 500c58.77 0 106.41-47.57 106.41-106.25S265.33 287.5 206.56 287.5s-106.41 47.57-106.41 106.25S147.79 500 206.56 500Z\" style=\"fill:url(#h)\"/><path d=\"M206.56 500c58.77 0 106.41-47.57 106.41-106.25S265.33 287.5 206.56 287.5s-106.41 47.57-106.41 106.25S147.79 500 206.56 500Z\" style=\"fill:url(#i);fill-opacity:.32\"/><rect width=\"200.3\" height=\"200\" y=\"237.5\" rx=\"40.66\" ry=\"40.66\" style=\"fill:url(#j)\"/><rect width=\"200.3\" height=\"200\" y=\"237.5\" rx=\"40.66\" ry=\"40.66\" style=\"fill:url(#k);fill-opacity:.6\"/><path d=\"m57 372.15 21.72-11.32c2.45 4.94 5.64 8.58 9.58 10.92 3.99 2.34 8.36 3.51 13.09 3.51 5.27 0 9.29-1.06 12.05-3.19 2.77-2.18 4.15-5.45 4.15-9.8 0-3.4-1.33-6.27-3.99-8.61-2.66-2.39-7.37-4.2-14.13-5.42-12.88-2.34-22.25-6.43-28.1-12.28-5.8-5.85-8.7-13.13-8.7-21.84 0-10.84 3.83-19.5 11.5-25.99 7.66-6.48 17.78-9.72 30.34-9.72 8.46 0 15.91 1.73 22.35 5.18 6.44 3.45 11.55 8.4 15.33 14.83l-21.23 10.92c-2.34-3.61-4.87-6.22-7.58-7.81-2.72-1.65-6.12-2.47-10.22-2.47-4.9 0-8.62 1.06-11.18 3.19-2.5 2.13-3.75 4.89-3.75 8.29 0 2.92 1.2 5.5 3.59 7.73 2.45 2.18 7.34 3.96 14.69 5.34 12.35 2.34 21.56 6.59 27.62 12.76 6.12 6.11 9.18 13.84 9.18 23.2 0 11.37-3.65 20.38-10.94 27.02-7.29 6.64-17.7 9.96-31.21 9.96-9.79 0-18.63-2.13-26.5-6.38-7.82-4.3-13.7-10.31-17.64-18.02Z\" style=\"fill:#fff\"/>".replace(/(id="|url\(#|href="#)([A-Za-z0-9_-]+)/g, (_m: string, a: string, b: string) => a + p + "bmsharepoint" + b) }} />,
  },
  outlook: {
    name: "Microsoft Outlook",
    viewBox: "60 90.4 570.02 539.67",
    tile: "#fff",
    body: (p) => <g dangerouslySetInnerHTML={{ __html: "<defs><linearGradient id=\"a\" x1=\"9.989\" x2=\"30.932\" y1=\"22.365\" y2=\"9.375\" gradientTransform=\"scale(15)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" style=\"stop-color:#20a7fa;stop-opacity:1\"/><stop offset=\".4\" style=\"stop-color:#3bd5ff;stop-opacity:1\"/><stop offset=\"1\" style=\"stop-color:#c4b0ff;stop-opacity:1\"/></linearGradient><linearGradient id=\"b\" x1=\"17.197\" x2=\"28.856\" y1=\"26.794\" y2=\"8.126\" gradientTransform=\"scale(15)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" style=\"stop-color:#165ad9;stop-opacity:1\"/><stop offset=\".501\" style=\"stop-color:#1880e5;stop-opacity:1\"/><stop offset=\"1\" style=\"stop-color:#8587ff;stop-opacity:1\"/></linearGradient><linearGradient id=\"c\" x1=\"25.701\" x2=\"12.756\" y1=\"27.048\" y2=\"16.501\" gradientTransform=\"scale(15)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".237\" style=\"stop-color:#448aff;stop-opacity:0\"/><stop offset=\".792\" style=\"stop-color:#0032b1;stop-opacity:.2\"/></linearGradient><linearGradient id=\"d\" x1=\"24.053\" x2=\"44.51\" y1=\"31.11\" y2=\"18.018\" gradientTransform=\"scale(15)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" style=\"stop-color:#1a43a6;stop-opacity:1\"/><stop offset=\".492\" style=\"stop-color:#2052cb;stop-opacity:1\"/><stop offset=\"1\" style=\"stop-color:#5f20cb;stop-opacity:1\"/></linearGradient><linearGradient id=\"e\" x1=\"29.828\" x2=\"17.397\" y1=\"30.327\" y2=\"19.571\" gradientTransform=\"scale(15)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" style=\"stop-color:#0045b9;stop-opacity:0\"/><stop offset=\".67\" style=\"stop-color:#0d1f69;stop-opacity:.2\"/></linearGradient><linearGradient id=\"g\" x1=\"41.998\" x2=\"23.852\" y1=\"29.943\" y2=\"29.943\" gradientTransform=\"scale(15)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" style=\"stop-color:#4dc4ff;stop-opacity:1\"/><stop offset=\".196\" style=\"stop-color:#0fafff;stop-opacity:1\"/></linearGradient><linearGradient id=\"k\" x1=\"3.458\" x2=\"20.929\" y1=\"37.872\" y2=\"37.86\" gradientTransform=\"scale(15)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".206\" style=\"stop-color:#6ce0ff;stop-opacity:1\"/><stop offset=\".535\" style=\"stop-color:#50d5ff;stop-opacity:0\"/></linearGradient><radialGradient id=\"f\" cx=\"0\" cy=\"0\" r=\"1\" fx=\"0\" fy=\"0\" gradientTransform=\"matrix(0 -405.04051 438.393 0 360.027 102.268)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".568\" style=\"stop-color:#275ff0;stop-opacity:0\"/><stop offset=\".992\" style=\"stop-color:#002177;stop-opacity:1\"/></radialGradient><radialGradient id=\"h\" cx=\"0\" cy=\"0\" r=\"1\" fx=\"0\" fy=\"0\" gradientTransform=\"scale(173.58) rotate(-45 5.168 -1.292)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".259\" style=\"stop-color:#0060d1;stop-opacity:.4\"/><stop offset=\".908\" style=\"stop-color:#0383f1;stop-opacity:0\"/></radialGradient><radialGradient id=\"i\" cx=\"0\" cy=\"0\" r=\"1\" fx=\"0\" fy=\"0\" gradientTransform=\"matrix(357.40702 -468.44593 423.59457 323.18709 159.471 697.08)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".732\" style=\"stop-color:#f4a7f7;stop-opacity:0\"/><stop offset=\"1\" style=\"stop-color:#f4a7f7;stop-opacity:.501961\"/></radialGradient><radialGradient id=\"j\" cx=\"0\" cy=\"0\" r=\"1\" fx=\"0\" fy=\"0\" gradientTransform=\"matrix(-170.86087 259.7254 -674.01813 -443.40415 278.562 412.979)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" style=\"stop-color:#49deff;stop-opacity:1\"/><stop offset=\".724\" style=\"stop-color:#29c3ff;stop-opacity:1\"/></radialGradient><radialGradient id=\"l\" cx=\"0\" cy=\"0\" r=\"1\" fx=\"0\" fy=\"0\" gradientTransform=\"rotate(46.924 -378.504 245.25) scale(315.927)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".039\" style=\"stop-color:#0091ff;stop-opacity:1\"/><stop offset=\".919\" style=\"stop-color:#183dad;stop-opacity:1\"/></radialGradient><radialGradient id=\"m\" cx=\"0\" cy=\"0\" r=\"1\" fx=\"0\" fy=\"0\" gradientTransform=\"matrix(0 168 -193.782 0 180 491.159)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\".558\" style=\"stop-color:#0fa5f7;stop-opacity:0\"/><stop offset=\"1\" style=\"stop-color:#74c6ff;stop-opacity:.501961\"/></radialGradient></defs><path d=\"m463.984 140.145-344.347 218.27-29.614-46.72v-40.257a43.26 43.26 0 0 1 19.72-36.293L309.91 105.258c30.496-19.79 69.777-19.793 100.277-.008Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#a)\"/><path d=\"M407.102 103.34a91.293 91.293 0 0 1 3.082 1.914l156.214 101.332-387.336 245.52-59.437-93.77L403.895 177.8c26.925-17.102 28.105-55.57 3.207-74.461Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#b)\"/><path d=\"M407.102 103.34a91.293 91.293 0 0 1 3.082 1.914l156.214 101.332-387.336 245.52-59.437-93.77L403.895 177.8c26.925-17.102 28.105-55.57 3.207-74.461Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#c)\"/><path d=\"M333.602 498.988 179.066 452.11 507.63 243.836c27.672-17.54 27.601-57.938-.133-75.379l-1.48-.93 4.261 2.649 99.996 64.867a43.263 43.263 0 0 1 19.723 36.3v38.962Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#d)\"/><path d=\"M333.602 498.988 179.066 452.11 507.63 243.836c27.672-17.54 27.601-57.938-.133-75.379l-1.48-.93 4.261 2.649 99.996 64.867a43.263 43.263 0 0 1 19.723 36.3v38.962Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#e)\"/><path d=\"M410.188 105.25c-30.5-19.785-69.782-19.781-100.282.008L109.742 235.145a43.26 43.26 0 0 0-19.719 36.292v1.97a44.479 44.479 0 0 0 20.735 36.16l248.887 156.91L609.16 309.805a44.468 44.468 0 0 0 20.824-37.664v38.168l.008-38.965c0-14.66-7.426-28.32-19.722-36.301Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#f)\"/><path d=\"M315.77 630.05h220.449c51.777 0 93.75-41.972 93.75-93.75V272.14c0 15.301-7.864 29.528-20.82 37.665l-327.907 205.89a60.712 60.712 0 0 0-28.422 51.414c.004 34.762 28.184 62.942 62.95 62.942Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#g)\"/><path d=\"M315.77 630.05h220.449c51.777 0 93.75-41.972 93.75-93.75V272.14c0 15.301-7.864 29.528-20.82 37.665l-327.907 205.89a60.712 60.712 0 0 0-28.422 51.414c.004 34.762 28.184 62.942 62.95 62.942Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#h)\"/><path d=\"M315.77 630.05h220.449c51.777 0 93.75-41.972 93.75-93.75V272.14c0 15.301-7.864 29.528-20.82 37.665l-327.907 205.89a60.712 60.712 0 0 0-28.422 51.414c.004 34.762 28.184 62.942 62.95 62.942Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#i)\"/><path d=\"M405.402 630.035H183.738c-51.777 0-93.75-41.972-93.75-93.75v-264.34a44.473 44.473 0 0 0 20.754 37.621l327.582 206.52a61.737 61.737 0 0 1 28.809 52.226c-.004 34.09-27.64 61.723-61.73 61.723Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#j)\"/><path d=\"M405.402 630.035H183.738c-51.777 0-93.75-41.972-93.75-93.75v-264.34a44.473 44.473 0 0 0 20.754 37.621l327.582 206.52a61.737 61.737 0 0 1 28.809 52.226c-.004 34.09-27.64 61.723-61.73 61.723Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#k)\"/><path d=\"M108.75 345h142.5c26.926 0 48.75 21.824 48.75 48.75v142.5c0 26.926-21.824 48.75-48.75 48.75h-142.5C81.824 585 60 563.176 60 536.25v-142.5C60 366.824 81.824 345 108.75 345Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#l)\"/><path d=\"M108.75 345h142.5c26.926 0 48.75 21.824 48.75 48.75v142.5c0 26.926-21.824 48.75-48.75 48.75h-142.5C81.824 585 60 563.176 60 536.25v-142.5C60 366.824 81.824 345 108.75 345Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:url(#m)\"/><path d=\"M179.387 534c-19.848 0-36.137-6.21-48.875-18.625-12.739-12.414-19.11-28.617-19.11-48.605 0-21.11 6.465-38.18 19.395-51.22C143.73 402.517 160.66 396 181.594 396c19.781 0 35.879 6.238 48.297 18.715 12.484 12.476 18.726 28.93 18.726 49.351 0 20.985-6.469 37.899-19.398 50.75C216.352 527.606 199.742 534 179.387 534Zm.574-26.352c10.816 0 19.523-3.695 26.117-11.082 6.594-7.386 9.89-17.664 9.89-30.824 0-13.719-3.202-24.394-9.6-32.031-6.403-7.637-14.95-11.453-25.638-11.453-11.011 0-19.878 3.941-26.597 11.824-6.723 7.824-10.082 18.191-10.082 31.102 0 13.101 3.36 23.468 10.082 31.101 6.719 7.574 15.328 11.363 25.828 11.363Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:#fff;fill-opacity:1\"/><path d=\"M179.332 535.848c-19.77 0-36-6.375-48.691-19.13-12.688-12.753-19.036-29.398-19.036-49.929 0-21.684 6.442-39.219 19.325-52.61 12.882-13.394 29.75-20.09 50.601-20.09 19.703 0 35.742 6.411 48.114 19.227 12.437 12.82 18.652 29.72 18.652 50.7 0 21.55-6.442 38.93-19.32 52.129-12.82 13.136-29.368 19.703-49.645 19.703Zm.57-27.067c10.778 0 19.453-3.797 26.02-11.383 6.57-7.59 9.851-18.144 9.851-31.664 0-14.093-3.187-25.058-9.562-32.902-6.379-7.844-14.89-11.766-25.54-11.766-10.972 0-19.804 4.047-26.5 12.149-6.694 8.031-10.042 18.683-10.042 31.945 0 13.457 3.348 24.106 10.043 31.95 6.695 7.78 15.273 11.671 25.73 11.671Zm0 0\" style=\"stroke:none;fill-rule:nonzero;fill:#fff;fill-opacity:1\"/>".replace(/(id="|url\(#|href="#)([A-Za-z0-9_-]+)/g, (_m: string, a: string, b: string) => a + p + "bmoutlook" + b) }} />,
  },
  microsoft365: {
    name: "Microsoft 365",
    viewBox: "0 0 256 256",
    tile: "#fff",
    body: () => <g dangerouslySetInnerHTML={{ __html: "<path fill=\"#f1511b\" d=\"M121.666 121.666H0V0h121.666z\"/><path fill=\"#80cc28\" d=\"M256 121.666H134.335V0H256z\"/><path fill=\"#00adef\" d=\"M121.663 256.002H0V134.336h121.663z\"/><path fill=\"#fbbc09\" d=\"M256 256.002H134.335V134.336H256z\"/>" }} />,
  },
  website: {
    name: "Website forms",
    viewBox: "0 0 24 24",
    tile: "#eef0f4",
    body: () => <path d="M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18ZM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9" fill="none" stroke="#3a4150" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />,
  },
  jotform: {
    name: "Jotform",
    viewBox: "0 0 24 24",
    tile: "#eef0f4",
    body: () => <path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5ZM14 3.5V8h4M9 12h6M9 15h6M9 18h3" fill="none" stroke="#3a4150" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />,
  },
  childcare: {
    name: "Childcare management software",
    viewBox: "0 0 24 24",
    tile: "#eef0f4",
    body: () => <path d="M4 6.5h16v11H4zM4 10h16M8 6.5v-2M16 6.5v-2M8 13.5h3" fill="none" stroke="#3a4150" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />,
  },
  workforce: {
    name: "Payroll and rostering",
    viewBox: "0 0 24 24",
    tile: "#eef0f4",
    body: () => <path d="M4 6h16v13H4zM4 10h16M9 6v13M14 13h3M14 16h3" fill="none" stroke="#3a4150" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />,
  },
  funding: {
    name: "Funding portal",
    viewBox: "0 0 24 24",
    tile: "#eef0f4",
    body: () => <path d="M4 10l8-5l8 5M5.5 10v8M9.5 10v8M14.5 10v8M18.5 10v8M3.5 19.5h17" fill="none" stroke="#3a4150" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />,
  },
  xero: {
    name: "Xero",
    viewBox: "0 0 256 256",
    tile: "#fff",
    body: () => (
      <>
        <path fill="#1fc0e7" d="M128.003 256C198.693 256 256 198.689 256 128C256 57.3 198.699 0 128.003 0S0 57.3 0 128c0 70.689 57.307 128 128.003 128" />
        <path fill="#fff" d="m62.367 127.968l21.8-21.902a3.913 3.913 0 0 0-2.782-6.656c-1.052 0-2.036.41-2.776 1.166L56.821 122.38l-21.874-21.845a3.9 3.9 0 0 0-2.76-1.126a3.908 3.908 0 0 0-2.736 6.695l21.8 21.829l-21.788 21.845c-.763.762-1.184 1.752-1.184 2.805a3.913 3.913 0 0 0 3.909 3.914a3.87 3.87 0 0 0 2.759-1.138l21.845-21.857l21.76 21.771c.774.797 1.764 1.224 2.833 1.224a3.91 3.91 0 0 0 3.903-3.914c0-1.041-.398-2.02-1.138-2.76l-21.788-21.879zm129.599-.006a7.114 7.114 0 0 0 7.111 7.111c3.903 0 7.088-3.186 7.088-7.11c0-3.926-3.185-7.112-7.094-7.112c-3.908 0-7.088 3.186-7.088 7.111zm-13.454 0c0-11.35 9.216-20.594 20.56-20.594c11.32 0 20.553 9.245 20.553 20.594s-9.227 20.594-20.554 20.594c-11.338 0-20.56-9.233-20.56-20.594m-8.09 0c0 15.815 12.857 28.695 28.65 28.695s28.649-12.868 28.649-28.69c0-15.814-12.857-28.694-28.65-28.694c-15.798 0-28.649 12.874-28.649 28.695zm-2.03-28.2h-1.196c-3.612 0-7.094 1.138-10 3.385c-.399-1.74-1.969-3.072-3.835-3.072a3.87 3.87 0 0 0-3.868 3.891l.011 48.327c0 2.145 1.764 3.892 3.897 3.892a3.914 3.914 0 0 0 3.908-3.903v-29.719c0-9.898.91-13.903 9.375-14.961c.797-.097 1.639-.08 1.65-.08c2.31-.085 3.96-1.684 3.96-3.84a3.923 3.923 0 0 0-3.926-3.914zm-75.015 23.484c0-.114.012-.228.017-.33c2.265-8.988 10.388-15.627 20.054-15.627c9.785 0 17.977 6.792 20.138 15.94H93.372zm48.202-.74c-1.684-7.981-6.047-14.54-12.686-18.75c-9.716-6.178-22.54-5.837-31.915.853c-7.657 5.444-12.077 14.365-12.077 23.552c0 2.304.284 4.63.853 6.924c2.89 11.377 12.664 20.002 24.315 21.43c3.458.42 6.826.227 10.297-.683c3.003-.74 5.899-1.946 8.567-3.664c2.77-1.78 5.086-4.136 7.339-6.952c.034-.056.08-.096.125-.153c1.559-1.934 1.268-4.7-.438-6.008c-1.445-1.109-3.869-1.558-5.769.888c-.41.592-.87 1.195-1.365 1.792c-1.519 1.678-3.402 3.3-5.655 4.562a20.6 20.6 0 0 1-9.614 2.43c-11.366-.131-17.442-8.079-19.61-13.745a21 21 0 0 1-.87-3.3l-.057-.597h40.79c5.586-.125 8.59-4.079 7.759-8.59z" />
      </>
    ),
  },
  sage: {
    name: "Sage",
    viewBox: "0 0 24 24",
    tile: "#000",
    body: () => (
      <>
        <path d="M2.702 5.316C1.167 5.316 0 6.48 0 7.972c0 1.635 1.167 2.267 2.46 2.655 1.224.387 1.804.818 1.804 1.666 0 .86-.64 1.465-1.477 1.465-.84 0-1.566-.604-1.566-1.535 0-.516.242-.647.242-.934 0-.33-.227-.574-.599-.574-.423 0-.864.647-.864 1.566 0 1.48 1.266 2.57 2.787 2.57 1.535 0 2.701-1.163 2.701-2.656 0-1.623-1.166-2.267-2.472-2.655-1.209-.372-1.792-.818-1.792-1.666 0-.845.626-1.45 1.463-1.45.867 0 1.565.617 1.577 1.465.016.388.285.617.599.617a.592.592 0 0 0 .61-.647c-.027-1.48-1.263-2.543-2.771-2.543zm6.171 9.52c.683 0 1.21-.23 1.21-.69a.57.57 0 0 0-.557-.574c-.2 0-.341.085-.668.085-.882 0-1.577-.76-1.577-1.65 0-.962.71-1.725 1.608-1.725 1.009 0 1.65.775 1.65 1.895v2.054c0 .36.284.604.625.604.327 0 .61-.244.61-.604v-2.097c0-1.72-1.178-2.984-2.858-2.984-1.566 0-2.86 1.22-2.86 2.856 0 1.58 1.282 2.83 2.817 2.83zm6.257 3.848c1.535 0 2.701-1.163 2.701-2.656 0-1.635-1.166-2.267-2.472-2.655-1.209-.387-1.792-.818-1.792-1.666s.64-1.465 1.463-1.465c.84 0 1.577.604 1.577 1.535 0 .519-.241.647-.241.934 0 .33.226.574.583.574.441 0 .882-.647.882-1.566 0-1.48-1.278-2.57-2.801-2.57-1.535 0-2.687 1.163-2.687 2.656 0 1.623 1.152 2.267 2.46 2.655 1.224.372 1.804.818 1.804 1.666 0 .86-.64 1.45-1.462 1.45-.883 0-1.566-.601-1.578-1.465-.015-.388-.3-.604-.598-.604-.327 0-.626.216-.61.631.011 1.499 1.247 2.546 2.77 2.546zm6.171-3.849c.795 0 1.424-.229 1.862-.503.426-.272.595-.504.595-.76 0-.272-.2-.516-.568-.516-.441 0-.795.66-1.877.66-.952 0-1.707-.76-1.707-1.722 0-.95.725-1.724 1.635-1.724.982 0 1.508.647 1.508 1.062 0 .116-.085.174-.2.174h-1.194c-.326 0-.568.216-.568.503 0 .314.242.546.568.546h1.636c.625 0 1.009-.33 1.009-.89 0-1.408-1.194-2.512-2.774-2.512-1.566 0-2.83 1.263-2.83 2.84s1.312 2.842 2.905 2.842z" fill="#00D639" />
      </>
    ),
  },
  hubspot: {
    name: "HubSpot",
    viewBox: "0 0 24 24",
    tile: "#fff",
    body: () => (
      <>
        <path d="M18.164 7.93V5.084a2.198 2.198 0 001.267-1.978v-.067A2.2 2.2 0 0017.238.845h-.067a2.2 2.2 0 00-2.193 2.193v.067a2.196 2.196 0 001.252 1.973l.013.006v2.852a6.22 6.22 0 00-2.969 1.31l.012-.01-7.828-6.095A2.497 2.497 0 104.3 4.656l-.012.006 7.697 5.991a6.176 6.176 0 00-1.038 3.446c0 1.343.425 2.588 1.147 3.607l-.013-.02-2.342 2.343a1.968 1.968 0 00-.58-.095h-.002a2.033 2.033 0 102.033 2.033 1.978 1.978 0 00-.1-.595l.005.014 2.317-2.317a6.247 6.247 0 104.782-11.134l-.036-.005zm-.964 9.378a3.206 3.206 0 113.215-3.207v.002a3.206 3.206 0 01-3.207 3.207z" fill="#FF7A59" />
      </>
    ),
  },
  gmail: {
    name: "Gmail",
    viewBox: "0 0 256 204",
    tile: "#fff",
    body: (p) => (
      <>
        <defs>
          <linearGradient id={p + "bmgmailSVGHzDbHcwG"} x1="165" x2="165" y1="44" y2="166" gradientUnits="userSpaceOnUse">
            <stop stopColor="#60d673" />
            <stop offset=".17" stopColor="#42c868" />
            <stop offset=".39" stopColor="#0ebc5f" />
            <stop offset=".62" stopColor="#00a9bb" />
            <stop offset=".86" stopColor="#3c90ff" />
            <stop offset="1" stopColor="#3186ff" />
          </linearGradient>
          <linearGradient id={p + "bmgmailSVG41ATXboZ"} x1="8" x2="184" y1="46.13" y2="46.13" gradientUnits="userSpaceOnUse">
            <stop offset=".08" stopColor="#ff63a0" />
            <stop offset=".3" stopColor="#fc413d" />
            <stop offset=".5" stopColor="#fc413d" />
            <stop offset=".65" stopColor="#fc413d" />
            <stop offset=".72" stopColor="#fc5c30" />
            <stop offset=".86" stopColor="#feb10c" />
            <stop offset=".91" stopColor="#fec700" />
            <stop offset=".96" stopColor="#ffdb0f" />
          </linearGradient>
        </defs>
        <path fill={"url(#" + p + "bmgmailSVGHzDbHcwG)"} d="M146 44h38v110c0 6.627-5.373 12-12 12h-20a6 6 0 0 1-6-6z" transform="translate(-11.636 -37.818)scale(1.45454)" />
        <path fill="#fc413d" d="M55.273 26.182H0v160c0 9.638 7.816 17.454 17.455 17.454h29.09a8.727 8.727 0 0 0 8.728-8.728z" />
        <path fill={"url(#" + p + "bmgmailSVG41ATXboZ)"} d="M39.226 30.456c-8.033-6.752-20.018-5.714-26.77 2.319c-6.752 8.032-5.714 20.017 2.319 26.77l76.078 63.949a8 8 0 0 0 10.295 0l76.078-63.95c8.032-6.752 9.07-18.737 2.318-26.77c-6.752-8.032-18.737-9.07-26.769-2.318L96 78.18z" transform="translate(-11.636 -37.818)scale(1.45454)" />
      </>
    ),
  },
  whatsapp: {
    name: "WhatsApp",
    viewBox: "0 0 256 258",
    tile: "#fff",
    body: (p) => (
      <>
        <defs>
          <linearGradient id={p + "bmwhatsappSVGK3KZq49U"} x1="50%" x2="50%" y1="100%" y2="0%">
            <stop offset="0%" stopColor="#1faf38" />
            <stop offset="100%" stopColor="#60d669" />
          </linearGradient>
          <linearGradient id={p + "bmwhatsappSVGefMkoEOd"} x1="50%" x2="50%" y1="100%" y2="0%">
            <stop offset="0%" stopColor="#f9f9f9" />
            <stop offset="100%" stopColor="#fff" />
          </linearGradient>
        </defs>
        <path fill={"url(#" + p + "bmwhatsappSVGK3KZq49U)"} d="M5.463 127.456c-.006 21.677 5.658 42.843 16.428 61.499L4.433 252.697l65.232-17.104a123 123 0 0 0 58.8 14.97h.054c67.815 0 123.018-55.183 123.047-123.01c.013-32.867-12.775-63.773-36.009-87.025c-23.23-23.25-54.125-36.061-87.043-36.076c-67.823 0-123.022 55.18-123.05 123.004" />
        <path fill={"url(#" + p + "bmwhatsappSVGefMkoEOd)"} d="M1.07 127.416c-.007 22.457 5.86 44.38 17.014 63.704L0 257.147l67.571-17.717c18.618 10.151 39.58 15.503 60.91 15.511h.055c70.248 0 127.434-57.168 127.464-127.423c.012-34.048-13.236-66.065-37.3-90.15C194.633 13.286 162.633.014 128.536 0C58.276 0 1.099 57.16 1.071 127.416m40.24 60.376l-2.523-4.005c-10.606-16.864-16.204-36.352-16.196-56.363C22.614 69.029 70.138 21.52 128.576 21.52c28.3.012 54.896 11.044 74.9 31.06c20.003 20.018 31.01 46.628 31.003 74.93c-.026 58.395-47.551 105.91-105.943 105.91h-.042c-19.013-.01-37.66-5.116-53.922-14.765l-3.87-2.295l-40.098 10.513z" />
        <path fill="#fff" d="M96.678 74.148c-2.386-5.303-4.897-5.41-7.166-5.503c-1.858-.08-3.982-.074-6.104-.074c-2.124 0-5.575.799-8.492 3.984c-2.92 3.188-11.148 10.892-11.148 26.561s11.413 30.813 13.004 32.94c1.593 2.123 22.033 35.307 54.405 48.073c26.904 10.609 32.379 8.499 38.218 7.967c5.84-.53 18.844-7.702 21.497-15.139c2.655-7.436 2.655-13.81 1.859-15.142c-.796-1.327-2.92-2.124-6.105-3.716s-18.844-9.298-21.763-10.361c-2.92-1.062-5.043-1.592-7.167 1.597c-2.124 3.184-8.223 10.356-10.082 12.48c-1.857 2.129-3.716 2.394-6.9.801c-3.187-1.598-13.444-4.957-25.613-15.806c-9.468-8.442-15.86-18.867-17.718-22.056c-1.858-3.184-.199-4.91 1.398-6.497c1.431-1.427 3.186-3.719 4.78-5.578c1.588-1.86 2.118-3.187 3.18-5.311c1.063-2.126.531-3.986-.264-5.579c-.798-1.593-6.987-17.343-9.819-23.64" />
      </>
    ),
  },
  resend: {
    name: "Resend",
    viewBox: "0 0 256 256",
    tile: "#fff",
    body: () => (
      <>
        <path d="M156.575 0c49.582 0 79.07 29.488 79.07 68.632s-29.488 68.632-79.07 68.632h-25.052L256 256h-87.942l-94.729-90.03c-6.784-6.263-9.916-13.57-9.916-19.833c0-8.873 6.263-16.701 18.267-20.094l48.8-13.048c18.527-4.958 31.314-19.31 31.314-38.1c0-22.964-18.79-36.273-42.014-36.273H0V0z" />
      </>
    ),
  },
  composio: {
    name: "Composio",
    viewBox: "0 0 256 297",
    tile: "#fff",
    body: () => (
      <>
        <path d="m152.928 1.72l.685.299l89.596 41.38C251.07 46.944 256 54.796 256 63.322V98.37c0 12.785-10.89 22.883-23.612 21.9l-101.453-7.573v71.251l101.438-7.573l1.189-.06c12.183-.298 22.433 9.541 22.362 21.888l-.001 13.984l.045.283c.039.388.024.772-.04 1.142l-.004 19.638c0 8.592-5.057 16.328-12.776 19.917l-89.518 41.301c-14.593 6.758-31.182-3.882-31.182-19.917l-.003-30.889l-37.3 7.633c-13.608 2.794-26.402-7.648-26.402-21.536l-.003-31.916l-35.13 2.63C10.908 201.37 0 191.304 0 178.57v-60.497c0-12.79 10.899-22.892 23.625-21.9l35.115 2.62l.003-31.908c0-13.888 12.793-24.33 26.398-21.536l37.304 7.627l.003-31.026c0-15.732 16.08-26.253 30.48-20.23m80.106 183.117l-102.1 7.62v40.807l116.503-23.826l.002-11.267l-.013-.72c-.35-7.404-6.838-13.203-14.392-12.614M67.23 107.934V188.7l55.219-4.12v-72.52zm63.705-44.557v40.808l102.085 7.62l.74.04c7.465.181 13.754-5.862 13.754-13.476l-.002-11.152z" />
      </>
    ),
  },
};

/* Names people write for the School Kids Aloud tools, mapped to a mark above. The neutral glyphs stand
   for systems whose vendor is not yet confirmed (discovery) and for tools with no open-licence mark. */
const ALIAS: Record<string, string> = {
  microsoftsharepoint: "sharepoint", microsoftoutlook: "outlook", "microsoft365andoutlook": "outlook", m365: "microsoft365",
  websiteforms: "website", websiteenquiryform: "website", web: "website", jotformpreschoolform: "jotform",
  "childcaremanagementsoftware(needsdiscovery)": "childcare", existingchildcaremanagementsoftware: "childcare",
  "payrollandrostering(needsdiscovery)": "workforce", existingworkforcemanagementsoftware: "workforce",
  "fundingportal(proposed)": "funding", ncsandecce: "funding", ncsandeccerecords: "funding",
};

/** The mark for a tool, by id or by the name people write ("HubSpot", "hubspot", "WhatsApp Business"). */
export const markOf = (tool: string): Mark | undefined => {
  const key = String(tool || "").trim().toLowerCase().replace(/\s+/g, "");
  return MARKS[key] || MARKS[key.replace(/business$/, "")] || MARKS[ALIAS[key] ?? ""];
};
