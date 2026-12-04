
function InputField({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  required = true,
}) {
  return (
    <div className="form-group">
      <label>{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
      />
    </div>
  );
}

export default InputField;
