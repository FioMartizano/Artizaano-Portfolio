import { useLocation, useNavigate } from "react-router-dom";
import styles from "./BackButton.module.css";

type ReturnLocation = {
  pathname: string;
  scrollY: number;
};

function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();

  const goBack = () => {
    // A normal React Router navigation has a real history entry to return to.
    if (location.key !== "default") {
      navigate(-1);
      return;
    }

    // If an internal <a href> caused a full page reload, use the location
    // saved by ScrollRestoration before that document was unloaded.
    const savedReturnLocation = sessionStorage.getItem(
      "portfolio-return-location"
    );

    if (savedReturnLocation) {
      try {
        const previous: ReturnLocation = JSON.parse(savedReturnLocation);

        sessionStorage.removeItem("portfolio-return-location");

        if (previous.pathname !== location.pathname) {
          navigate(previous.pathname, {
            state: { restoreScrollY: previous.scrollY },
          });
          return;
        }
      } catch {
        sessionStorage.removeItem("portfolio-return-location");
      }
    }

    // Direct visits have no in-site page to return to.
    navigate("/");
  };

  return (
    <button type="button" className={styles.back} onClick={goBack}>
      <span aria-hidden="true">←</span> BACK
    </button>
  );
}

export default BackButton;
