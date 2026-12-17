import { useState, useEffect } from "react";
import { useLanguageStore } from "../../store/useLanguageStore";

const Header = () => {
  const [currentTime, setCurrentTime] = useState("");
  const { language } = useLanguageStore();

  // Function to get the locale based on selected language
  const getLocale = () => {
    switch (language) {
      case "English":
        return "en-US";
      case "Tamil":
        return "ta-IN";
      case "Hindi":
        return "hi-IN";
      default:
        return "en-US"; // Fallback to English
    }
  };

  useEffect(() => {
    // Function to update time based on selected language
    const updateTime = () => {
      const now = new Date();
      const options = {
        weekday: "short",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
      };
      const formattedTime = new Intl.DateTimeFormat(getLocale(), options).format(now);
      setCurrentTime(formattedTime);
    };

    // Update the time immediately
    updateTime();

    // Set up an interval to update the time every second
    const intervalId = setInterval(updateTime, 1000);

    // Cleanup interval on component unmount
    return () => clearInterval(intervalId);
  }, [language]);

  return (
    <section className="bg-[#2F2F8F]">
      <div className="2xl:container mx-auto h-[6vh]">
        <div className="w-[94%] mx-auto grid grid-cols-1 md:grid-cols-2 h-[6vh]">
          {/* Logo */}
          <div className="flex justify-between items-center">
            <p className="text-white font-[Poppins] uppercase text-[15px] font-bold">Tell-V-Port</p>
          </div>
          {/* Time */}
          <ul className="flex flex-col justify-center items-center md:flex-row md:justify-end gap-4 h-[100%]">
            <li className="text-white font-[Poppins]">{currentTime}</li>
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Header;
