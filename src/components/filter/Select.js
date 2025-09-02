import { useState, useRef, useEffect, useCallback } from 'react';
import styled from 'styled-components';

export function Select({
  placeholder,
  value,
  onChange,
  options,
  disabled = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef(null);
  
  // Вычисляем динамическую высоту dropdown
  const maxVisibleOptions = 5;
  const optionHeight = 40;
  const shouldShowScroll = options.length > maxVisibleOptions;
  const dynamicHeight = shouldShowScroll 
    ? maxVisibleOptions * optionHeight 
    : options.length * optionHeight;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = useCallback(
    (optionValue) => {
      onChange(optionValue);
      setIsOpen(false);
    },
    [onChange]
  );

  const toggleOpen = useCallback(() => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  }, [isOpen, disabled]);

  const handleClear = useCallback((e) => {
    e.stopPropagation();
    onChange('');
    setIsOpen(false);
  }, [onChange]);

  const handleOptionClick = useCallback(
    (optionValue) => () => handleSelect(optionValue),
    [handleSelect]
  );

  const selectedOption = options.find((opt) => opt.value === value);
  const displayText =
    selectedOption && selectedOption.value ? selectedOption.label : placeholder;

  return (
    <SelectContainer ref={selectRef}>
      <SelectButton onClick={toggleOpen} $isOpen={isOpen} disabled={disabled}>
        <SelectText $hasValue={!!value}>{displayText}</SelectText>
        {value ? (
          <ClearIcon onClick={handleClear}>
            <svg
              width="8"
              height="8"
              viewBox="0 0 8 8"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1 1L7 7M7 1L1 7"
                stroke="#B2B2B2"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </ClearIcon>
        ) : (
          <ChevronIcon $isOpen={isOpen}>
            <svg
              width="8"
              height="4"
              viewBox="0 0 8 4"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1 0.5L4 3.5L7 0.5"
                stroke="#B2B2B2"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </ChevronIcon>
        )}
      </SelectButton>

      {isOpen && !disabled && (
        <DropdownMenu $height={dynamicHeight} $hasScroll={shouldShowScroll}>
          {options.map((option, index) => (
            <DropdownItemWrapper key={option.value} $index={index}>
              {value === option.value && (
                <StrokePanel />
              )}
              <DropdownItem
                onClick={handleOptionClick(option.value)}
                $isSelected={value === option.value}
              >
                {option.label}
              </DropdownItem>
            </DropdownItemWrapper>
          ))}
        </DropdownMenu>
      )}
    </SelectContainer>
  );
}

const SelectContainer = styled.div`
  position: relative;
  width: 180px;

  @media (max-width: 950px) and (min-width: 531px) {
    width: 150px;
  }

  @media (max-width: 530px) {
    width: 240px;
  }
`;

const SelectButton = styled.button`
  width: 100%;
  height: 40px;
  padding: 12px 12px 12px 16px;
  background: ${(props) => (props.$isOpen ? '#334466' : '#263750')};
  border: 1px solid ${(props) => (props.$isOpen ? '#a4d65e' : '#83bf46')};
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  outline: none;
  transition: all 0.2s;
  opacity: ${(props) => (props.disabled ? 0.6 : 1)};

  &:hover {
    background: #334466;
    border-color: ${(props) => (props.disabled ? '#83bf46' : '#a4d65e')};
  }

  &:focus {
    background: #334466;
    border-color: ${(props) => (props.disabled ? '#83bf46' : '#a4d65e')};
    box-shadow: ${(props) =>
    props.disabled ? 'none' : '0 0 0 2px rgba(131, 191, 70, 0.2)'};
  }
`;

const SelectText = styled.span`
  color: ${(props) => (props.$hasValue ? '#ffffff' : '#b3b3b3')};
  font-size: 16px;
  font-family: 'Inter', sans-serif;
  font-weight: 400;
  text-align: left;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ChevronIcon = styled.div`
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: ${(props) => (props.$isOpen ? 'rotate(180deg)' : 'rotate(0)')};
  transition: transform 0.2s;

  svg {
    width: 8px;
    height: 4px;
  }
`;

const ClearIcon = styled.div`
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    svg path {
      stroke: #83bf46;
    }
  }

  svg {
    width: 8px;
    height: 8px;
  }
`;

const DropdownMenu = styled.div`
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  right: 0;
  background: #ffffff;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  overflow: hidden;
  z-index: 1000;
  height: ${(props) => props.$height}px;
  overflow-y: ${(props) => (props.$hasScroll ? 'auto' : 'hidden')};
  box-shadow: 0px 1px 4px 0px rgba(12, 12, 13, 0.05), 0px 1px 4px 0px rgba(12, 12, 13, 0.1);
  display: flex;
  flex-direction: column;

  ${(props) => props.$hasScroll && `
    &::-webkit-scrollbar {
      width: 4px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background: #d9d9d9;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb:hover {
      background: #bfbfbf;
    }
  `}
`;

const DropdownItemWrapper = styled.div`
  position: relative;
  width: 100%;
`;

const StrokePanel = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100%;
  background: rgba(131, 191, 70, 0.2);
  border-radius: 0;
  pointer-events: none;
  z-index: 0;
`;

const DropdownItem = styled.div`
  padding: 12px 16px;
  color: #1e1e1e;
  font-size: 16px;
  font-family: 'Inter', sans-serif;
  font-weight: ${(props) => (props.$isSelected ? 600 : 400)};
  line-height: 1.4;
  cursor: pointer;
  transition: all 0.2s;
  background: transparent;
  height: 40px;
  display: flex;
  align-items: center;
  position: relative;
  z-index: 1;
  flex-shrink: 0;

  &:hover {
    background: rgba(131, 191, 70, 0.2);
  }
`;
