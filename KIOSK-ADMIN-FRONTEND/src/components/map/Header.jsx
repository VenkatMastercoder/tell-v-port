export const Header = () => {
  return (
    <header className="bg-[#2F2F8F] text-white p-4 flex justify-between items-center">
      <div className="text-xl font-bold">TELL-V-PORT</div>
      <div className="text-sm">
        {new Date().toLocaleDateString('en-US', {
          weekday: 'short',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          hour12: true
        })}
      </div>
    </header>
  );
};

export default Header;