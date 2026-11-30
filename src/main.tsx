
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import { MobileColumn, MOBILE_COLUMN_WIDTH } from "./app/components/MobileColumn.tsx";
  import "./styles/index.css";

  // On a wide screen, show the app as a centered mobile-width column. Inside
  // that column (an iframe) and on real phones, render the app directly.
  const isInsideFrame = window.self !== window.top;
  const isWideScreen = window.matchMedia(
    `(min-width: ${MOBILE_COLUMN_WIDTH + 1}px)`
  ).matches;

  // Phones use overlay scrollbars, so hide desktop scrollbars inside the column
  if (isInsideFrame) {
    const style = document.createElement("style");
    style.textContent =
      "* { scrollbar-width: none; } *::-webkit-scrollbar { display: none; }";
    document.head.appendChild(style);
  }

  createRoot(document.getElementById("root")!).render(
    !isInsideFrame && isWideScreen ? <MobileColumn /> : <App />
  );
