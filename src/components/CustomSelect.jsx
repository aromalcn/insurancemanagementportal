import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check } from 'lucide-react'

const CustomSelect = ({ label, options, value, onChange, name, placeholder = 'Select an option' }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleSelect = (optionValue) => {
    // Simulate Event object for compatibility with common handleChange patterns
    const event = {
      target: {
        name: name,
        value: optionValue
      }
    }
    onChange(event)
    setIsOpen(false)
  }

  const selectedOption = options.find(opt => opt.value === value)

  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <div ref={dropdownRef} className={`custom-select-wrapper ${isOpen ? 'open' : ''}`}>
        <div 
          className={`custom-select-trigger ${isOpen ? 'open' : ''}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span>{selectedOption ? selectedOption.label : placeholder}</span>
          <ChevronDown className="dropdown-arrow" size={20} />
        </div>
        <div className="custom-options">
          {options.map((option) => (
            <div
              key={option.value}
              className={`custom-option ${value === option.value ? 'selected' : ''}`}
              onClick={() => handleSelect(option.value)}
            >
              {option.label}
              {value === option.value && <Check size={16} style={{ marginLeft: 'auto' }} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default CustomSelect
