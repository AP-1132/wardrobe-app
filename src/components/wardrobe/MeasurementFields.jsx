import { MEASUREMENT_FIELDS } from "../../utils/constants";

export default function MeasurementFields({
  category,
  measurements = {},
  onChange,
  disabled = false,
}) {
  const fields = MEASUREMENT_FIELDS[category] || [];

  if (fields.length === 0) return null;

  const handleFieldChange = (fieldKey, value) => {
    onChange({
      ...measurements,
      [fieldKey]: value,
    });
  };

  return (
    <div className="form-grid">
      {fields.map((field) => (
        <div key={field.key} className="form-group">
          <label htmlFor={`measurement-${field.key}`} className="form-label">
            {field.label}
            {field.unit ? ` (${field.unit})` : ""}
          </label>
          <input
            id={`measurement-${field.key}`}
            type={field.type || "text"}
            step={field.type === "number" ? "0.25" : undefined}
            min={field.type === "number" ? "0" : undefined}
            className="form-input"
            placeholder={field.placeholder || ""}
            value={measurements[field.key] ?? ""}
            disabled={disabled}
            onChange={(event) =>
              handleFieldChange(field.key, event.target.value)
            }
          />
        </div>
      ))}
    </div>
  );
}
