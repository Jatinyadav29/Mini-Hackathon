import { useLocation } from "react-router";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AppRoutes from "./router/AppRoutes";

const App = () => {
  const location = useLocation();

  const hideFooterRoutes = ["/login", "/register"];
  const validRoutes = ["/", "/login", "/register", "/draft", "/collection", "/about"];
  const isSquadView = location.pathname.startsWith("/squad/");

  const is404Page = !validRoutes.includes(location.pathname) && !isSquadView;
  const shouldHideFooter = hideFooterRoutes.includes(location.pathname) || is404Page;

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#000000] font-sans text-white antialiased">
      <div>
        <Navbar />
        <div className="flex-1">
          <AppRoutes />
        </div>
      </div>
      {!shouldHideFooter && <Footer />}
    </div>
  );
};

export default App;
