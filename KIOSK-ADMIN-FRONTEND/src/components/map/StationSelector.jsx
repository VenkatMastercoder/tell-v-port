export const StationSelector = ({ onChange }) => {
  return (
    <div className="absolute top-4 left-4 z-[1000] bg-white p-2 rounded-lg shadow-lg">
      <select
        className="block w-48 px-3 py-2 bg-white border rounded-md shadow-sm focus:outline-none"
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="kolhapur">KITCOEK</option>
        <option value="chennai">Chennai Central</option>
      </select>
    </div>
  );
};