import { FiCompass } from "react-icons/fi";
import ErrorScreen from "../components/ui/ErrorScreen";

export default function NotFound() {
  return (
    <ErrorScreen
      code="404"
      message="The page you're looking for doesn't exist or has been moved."
      icon={<FiCompass size={24} />}
      actionHref="/"
      actionLabel="Back to home"
    />
  );
}