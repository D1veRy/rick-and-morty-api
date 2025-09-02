import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  getFilterOptionsCache,
  setFilterOptionsCache
} from './filterOptionsCache';

const API_URL = 'https://rickandmortyapi.com/api/character/';

export function useFilterOptions() {
  const [filterOptions, setFilterOptions] = useState({
    status: [{ value: '', label: 'All' }],
    gender: [{ value: '', label: 'All' }],
    species: [{ value: '', label: 'All' }]
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const extractUniqueValues = useCallback((characters, field) => {
    const uniqueValues = new Set();

    characters.forEach((character) => {
      if (character[field] && character[field].trim()) {
        uniqueValues.add(character[field].toLowerCase());
      }
    });

    return Array.from(uniqueValues)
      .sort()
      .map((value) => ({
        value: value,
        label: value.charAt(0).toUpperCase() + value.slice(1)
      }));
  }, []);

  const fetchAllCharacters = useCallback(async () => {
    // Проверяем кэш
    const cachedOptions = getFilterOptionsCache();
    if (cachedOptions) {
      setFilterOptions(cachedOptions);
      setIsLoading(false);

      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      let allCharacters = [];
      let nextUrl = API_URL;

      // Загружаем все страницы персонажей для получения полного списка уникальных значений
      while (nextUrl) {
        const response = await axios.get(nextUrl);
        allCharacters = [...allCharacters, ...response.data.results];
        nextUrl = response.data.info.next;

        // Загружаем больше страниц для получения полного списка опций (примерно половину всех персонажей)
        if (allCharacters.length >= 400) {
          break;
        }
      }

      // Извлекаем уникальные значения для каждого поля
      const statusOptions = [
        { value: '', label: 'All' },
        ...extractUniqueValues(allCharacters, 'status')
      ];

      const genderOptions = [
        { value: '', label: 'All' },
        ...extractUniqueValues(allCharacters, 'gender')
      ];

      const speciesOptions = [
        { value: '', label: 'All' },
        ...extractUniqueValues(allCharacters, 'species')
      ];

      const newFilterOptions = {
        status: statusOptions,
        gender: genderOptions,
        species: speciesOptions
      };

      setFilterOptions(newFilterOptions);
      setFilterOptionsCache(newFilterOptions);
    } catch (err) {
      console.error('Error fetching filter options:', err);
      setError('Не удалось загрузить опции фильтров');
      
      // При ошибке оставляем только базовые опции "All"
      setFilterOptions({
        status: [{ value: '', label: 'All' }],
        gender: [{ value: '', label: 'All' }],
        species: [{ value: '', label: 'All' }]
      });
    } finally {
      setIsLoading(false);
    }
  }, [extractUniqueValues]);

  useEffect(() => {
    fetchAllCharacters();
  }, [fetchAllCharacters]);

  return {
    filterOptions,
    isLoading,
    error,
    refetch: fetchAllCharacters
  };
}
