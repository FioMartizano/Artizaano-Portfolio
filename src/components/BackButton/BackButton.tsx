import { useLocation, useNavigate } from "react-router-dom";
import styles from "./BackButton.module.css";

function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();

  const goBack = () => {
    // "default" means this is the first page opened (typed URL or new tab),
    // so there is nothing to go back to: go home instead
    if (location.key === "default") navigate("/");
    else navigate(-1);
  };

  return (
    <button type="button" className={styles.back} onClick={goBack}>
      <span aria-hidden="true">←</span> BACK
    </button>
  );
}

export default BackButton;