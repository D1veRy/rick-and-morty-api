import { useState, useCallback, useEffect } from 'react';
import styled from 'styled-components';
import { useData } from '../providers';
import { Select } from './Select';
import { useFilterOptions } from './useFilterOptions';

export function Filter() {
  const { setApiURL, apiURL, setActivePage } = useData();
  const { filterOptions, isLoading } = useFilterOptions();

  const [filters, setFilters] = useState({
    status: '',
    gender: '',
    species: '',
    name: '',
    type: ''
  });

  // Инициализация фильтров из URL при загрузке
  useEffect(() => {
    try {
      const url = new URL(apiURL);
      const urlFilters = {
        status: url.searchParams.get('status') || '',
        gender: url.searchParams.get('gender') || '',
        species: url.searchParams.get('species') || '',
        name: url.searchParams.get('name') || '',
        type: url.searchParams.get('type') || ''
      };
      setFilters(urlFilters);
    } catch (error) {
      console.error('Error parsing URL filters:', error);
    }
  }, [apiURL]);

  // Обработка изменений URL браузера (кнопки назад/вперед)
  useEffect(() => {
    const handlePopState = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const browserFilters = {
        status: urlParams.get('status') || '',
        gender: urlParams.get('gender') || '',
        species: urlParams.get('species') || '',
        name: urlParams.get('name') || '',
        type: urlParams.get('type') || ''
      };
      
      setFilters(browserFilters);
      
      // Обновляем API URL согласно URL браузера
      const params = new URLSearchParams();
      Object.entries(browserFilters).forEach(([key, value]) => {
        if (value) {
          params.append(key, value);
        }
      });

      const queryString = params.toString();
      const newApiUrl = `https://rickandmortyapi.com/api/character/${
        queryString ? '?' + queryString : ''
      }`;
      setApiURL(newApiUrl);
    };

    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [setApiURL]);

  const handleFilterChange = useCallback((filterName, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: value
    }));
  }, []);

  const updateBrowserURL = useCallback((filterParams) => {
    const urlParams = new URLSearchParams();
    
    Object.entries(filterParams).forEach(([key, value]) => {
      if (value) {
        urlParams.append(key, value);
      }
    });

    const queryString = urlParams.toString();
    const newPath = queryString ? `?${queryString}` : '';
    
    // Обновляем URL браузера без перезагрузки страницы
    window.history.pushState({}, '', `${window.location.pathname}${newPath}`);
  }, []);

  const handleApply = useCallback(() => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.append(key, value);
      }
    });

    const queryString = params.toString();
    const newUrl = `https://rickandmortyapi.com/api/character/${
      queryString ? '?' + queryString : ''
    }`;
    
    // Обновляем URL браузера
    updateBrowserURL(filters);
    
    // Сброс пагинации на первую страницу
    setActivePage(0);
    setApiURL(newUrl);
  }, [filters, setApiURL, setActivePage, updateBrowserURL]);

  const handleReset = useCallback(() => {
    // Сброс всех фильтров к начальному состоянию
    const initialFilters = {
      status: '',
      gender: '',
      species: '',
      name: '',
      type: ''
    };
    
    setFilters(initialFilters);
    
    // Очистка URL браузера
    window.history.pushState({}, '', window.location.pathname);
    
    // Сброс пагинации на первую страницу
    setActivePage(0);
    
    // Сброс URL к базовому состоянию без параметров
    setApiURL('https://rickandmortyapi.com/api/character/');
  }, [setApiURL, setActivePage]);

  const handleKeyPress = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        handleApply();
      }
    },
    [handleApply]
  );

  const handleStatusChange = useCallback(
    (value) => handleFilterChange('status', value),
    [handleFilterChange]
  );
  const handleGenderChange = useCallback(
    (value) => handleFilterChange('gender', value),
    [handleFilterChange]
  );
  const handleSpeciesChange = useCallback(
    (value) => handleFilterChange('species', value),
    [handleFilterChange]
  );
  const handleNameChange = useCallback(
    (e) => handleFilterChange('name', e.target.value),
    [handleFilterChange]
  );
  const handleTypeChange = useCallback(
    (e) => handleFilterChange('type', e.target.value),
    [handleFilterChange]
  );

  return (
    <FilterContainer>
      <FiltersWrapper>
        <FilterGroup>
          <Select
            placeholder="Status"
            value={filters.status}
            onChange={handleStatusChange}
            options={filterOptions.status}
            disabled={isLoading}
          />
        </FilterGroup>

        <FilterGroup>
          <Select
            placeholder="Gender"
            value={filters.gender}
            onChange={handleGenderChange}
            options={filterOptions.gender}
            disabled={isLoading}
          />
        </FilterGroup>

        <FilterGroup>
          <Select
            placeholder="Species"
            value={filters.species}
            onChange={handleSpeciesChange}
            options={filterOptions.species}
            disabled={isLoading}
          />
        </FilterGroup>

        <FilterGroup>
          <Input
            type="text"
            placeholder="Name"
            value={filters.name}
            onChange={handleNameChange}
            onKeyPress={handleKeyPress}
          />
        </FilterGroup>

        <FilterGroup>
          <Input
            type="text"
            placeholder="Type"
            value={filters.type}
            onChange={handleTypeChange}
            onKeyPress={handleKeyPress}
          />
        </FilterGroup>

        <ButtonContainer>
          <ApplyButton onClick={handleApply}>Apply</ApplyButton>
          <ResetButton onClick={handleReset}>Reset</ResetButton>
        </ButtonContainer>
      </FiltersWrapper>
    </FilterContainer>
  );
}

const FilterContainer = styled.div`
  display: flex;
  justify-content: flex-end;
  width: 100%;

  @media (max-width: 950px) and (min-width: 531px) {
    justify-content: center;
  }

  @media (max-width: 530px) {
    justify-content: center;
  }
`;

const FiltersWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: flex-end;
  max-width: 561px;

  @media (max-width: 950px) and (min-width: 531px) {
    display: grid;
    grid-template-columns: repeat(3, 150px);
    grid-template-rows: repeat(2, auto);
    gap: 15px;
    justify-content: center;
    align-items: center;
    justify-items: center;
    max-width: 482px;
    width: 482px;
    height: auto;
    min-height: 97px;
    margin: 0 auto;
  }

  @media (max-width: 530px) {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 15px;
    width: 100%;
    max-width: 530px;
    height: 372px;
    margin: 0 auto;
  }
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Input = styled.input`
  width: 180px;
  height: 40px;
  padding: 12px 16px;
  background: #263750;
  border: 1px solid #83bf46;
  border-radius: 8px;
  color: #ffffff;
  font-size: 16px;
  font-family: 'Inter', sans-serif;
  font-weight: 400;
  outline: none;
  transition: all 0.2s;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &::placeholder {
    color: #b3b3b3;
  }

  &:focus {
    background: #334466;
    border-color: #a4d65e;
    box-shadow: 0 0 0 2px rgba(131, 191, 70, 0.2);
  }

  &:hover {
    background: #334466;
    border-color: #a4d65e;
  }

  @media (max-width: 950px) and (min-width: 531px) {
    width: 150px;
  }

  @media (max-width: 530px) {
    width: 240px;
  }
`;

const ButtonContainer = styled.div`
  position: relative;
  width: 180px;
  height: 40px;
  display: flex;
  gap: 10px;

  @media (max-width: 950px) and (min-width: 531px) {
    width: 150px;
  }

  @media (max-width: 530px) {
    width: 240px;
    flex-direction: column;
    height: auto;
    gap: 15px;
  }
`;

const Button = styled.button`
  height: 40px;
  padding: 12px;
  border-radius: 8px;
  font-size: 16px;
  font-family: 'Inter', sans-serif;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  outline: none;
  width: 85px;

  @media (max-width: 950px) and (min-width: 531px) {
    width: 70px;
  }

  @media (max-width: 530px) {
    width: 240px;
  }

  &:active {
    transform: translateY(1px);
  }
`;

const ApplyButton = styled(Button)`
  background: transparent;
  border: 1px solid #83bf46;
  color: #83bf46;

  &:hover {
    background: #83bf46;
    color: #ffffff;
    box-shadow: 0 2px 8px rgba(131, 191, 70, 0.3);
  }

  &:focus {
    box-shadow: 0 0 0 2px rgba(131, 191, 70, 0.2);
  }
`;

const ResetButton = styled(Button)`
  background: transparent;
  border: 1px solid #ff5152;
  color: #ff5152;

  &:hover {
    background: #ff5152;
    color: #ffffff;
    box-shadow: 0 2px 8px rgba(255, 81, 82, 0.3);
  }

  &:focus {
    box-shadow: 0 0 0 2px rgba(255, 81, 82, 0.2);
  }
`;
