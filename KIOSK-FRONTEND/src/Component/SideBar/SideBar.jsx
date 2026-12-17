import {
  LogIn,
  LogOut,
  School,
  SquareParking,
  Ticket,
  Toilet,
  TrainFront,
  TrainTrack,
  Utensils,
} from "lucide-react";
import { useState } from "react";
import { useLanguageStore } from "../../store/useLanguageStore";
import { Link } from "react-router-dom";

const SideBar = () => {
  const { language, setLanguage } = useLanguageStore();
  const [isOpen, setIsOpen] = useState(false);
  const languages = ["English", "Tamil", "Hindi"];
  const toggleDropdown = () => setIsOpen(!isOpen);
  const handleLanguageChange = (selectedLang) => {
    setLanguage(selectedLang); // Update the global language state
    setIsOpen(false);
    console.log(`Language changed to: ${selectedLang}`);
  };

  // const buttonText = {
  //   English: "Chat with Assistant",
  //   Tamil: "உதவியுடன் பேசுங்கள்",
  //   Hindi: "सहायक से बात करें",
  // };

  const menuItems = [
    {
      id: 1,
      label: { English: "TRAINS", Tamil: "ரயில்கள்", Hindi: "ट्रेन" },
      icon: <TrainFront color="#2F2F8F" size={32} />,
      link: "/train",
    },
    {
      id: 2,
      label: { English: "PLATFORM", Tamil: "மேடை", Hindi: "मंच" },
      icon: <TrainTrack color="#2F2F8F" size={32} />,
      link: "/platfrom",
    },
    {
      id: 3,
      label: { English: "CLOAK ROOM", Tamil: "படை அறை", Hindi: "क्लोक रूम" },
      icon: <School color="#2F2F8F" size={32} />,
      link: "/clockroom",
    },
    {
      id: 4,
      label: { English: "COUNTER", Tamil: "கவுண்டர்", Hindi: "काउंटर" },
      icon: <Ticket color="#2F2F8F" size={32} />,
      link: "/counter",
    },
    {
      id: 5,
      label: { English: "RESTROOM", Tamil: "கழிவறை", Hindi: "शौचालय" },
      icon: <Toilet color="#2F2F8F" size={32} />,
      link: "/restroom",
    },
    {
      id: 6,
      label: {
        English: "FOOD COURT",
        Tamil: "உணவு மன்றம்",
        Hindi: "फूड कोर्ट",
      },
      icon: <Utensils color="#2F2F8F" size={32} />,
      link: "/foodcourt",
    },
    {
      id: 7,
      label: { English: "PARKING", Tamil: "நிறுத்துமிடம்", Hindi: "पार्किंग" },
      icon: <SquareParking color="#2F2F8F" size={32} />,
      link: "/parking",
    },
    {
      id: 9,
      label: {
        English: "STATION ENTRY",
        Tamil: "நிலைய நுழைவு",
        Hindi: "स्टेशन प्रवेश",
      },
      icon: <LogIn color="#2F2F8F" size={32} />,
      link: "/entry",
    },
    {
      id: 8,
      label: {
        English: "STATION EXIT",
        Tamil: "நிலைய வெளியேறல்",
        Hindi: "स्टेशन निकास",
      },
      icon: <LogOut color="#2F2F8F" size={32} />,
      link: "/exit",
    },
  ];

  return (
    <div className="h-screen w-full bg-[#f1f1f1] p-5 flex flex-col items-center">
      {/* Language Selector */}
      <div className="relative inline-block w-48 py-5 text-left">
        <button
          onClick={toggleDropdown}
          className="w-full px-4 py-2 text-white bg-green-700 rounded-lg shadow-md hover:bg-green-800 focus:outline-none"
        >
          {language}
          <span className="ml-2">&#9660;</span>
        </button>

        {isOpen && (
          <div className="absolute z-10 w-full mt-2 bg-white border rounded-lg shadow-lg">
            {languages.map((lang) => (
              <button
                key={lang}
                onClick={() => handleLanguageChange(lang)}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 focus:outline-none"
              >
                {lang}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Menu Options */}
      <div className="grid w-full max-w-md grid-cols-2 gap-4">
        {menuItems.map((item) => (
          <>
            <Link
              to={item.link}
              className="bg-white border border-[#2F2F8F] text-black px-4 py-6 rounded-lg shadow-md hover:bg-gray-100 flex flex-col justify-center items-center gap-2 transition-all transform hover:scale-105"
            >
              <button
                key={item.id}
                className="flex flex-col items-center justify-center gap-2"
              >
                {item.icon}
                <span className="text-sm font-medium">
                  {item.label[language]}
                </span>
              </button>
            </Link>
          </>
        ))}
      </div>

      {/* Chat Button */}
      <div className="w-full max-w-md mt-6 space-y-3">
        {/* <button className="w-full px-6 py-3 text-white transition-all transform bg-orange-500 rounded-lg shadow-md hover:bg-orange-600 hover:scale-105">
          {buttonText[language] || buttonText.English}{" "}
        </button> */}

      </div>
    </div>
  );
};

export default SideBar;
