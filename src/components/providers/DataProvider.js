import axios from 'axios';
import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useState,
  useMemo
} from 'react';

const API_URL = 'https://rickandmortyapi.com/api/character/';

const DataContext = createContext({});

export function DataProvider({ children }) {
  const [activePage, setActivePage] = useState(0);
  const [characters, setCharacters] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [isError, setIsError] = useState(false);
  const [info, setInfo] = useState({});
  const [apiURL, setApiURL] = useState(API_URL);
  const [baseURL, setBaseURL] = useState(API_URL);

  const fetchData = useCallback(
    async (url) => {
      setIsFetching(true);
      setIsError(false);

      axios
        .get(url)
        .then(({ data }) => {
          setIsFetching(false);
          setCharacters(data.results);
          setInfo(data.info);
        })
        .catch((e) => {
          setIsFetching(false);
          setIsError(true);
          console.error(e);
        });
    },
    [setIsFetching, setIsError, setCharacters, setInfo]
  );

  useEffect(() => {
    fetchData(apiURL);
  }, [apiURL, fetchData]);

  useEffect(() => {
    const currentURL = new URL(apiURL);
    currentURL.searchParams.delete('page');
    const currentBaseURL = currentURL.toString();

    if (currentBaseURL !== baseURL) {
      setActivePage(0);
      setBaseURL(currentBaseURL);
    }
  }, [apiURL, baseURL]);

  const dataValue = useMemo(
    () => ({
      activePage,
      setActivePage,
      apiURL,
      setApiURL,
      baseURL,
      characters,
      fetchData,
      isFetching,
      isError,
      info
    }),
    [
      activePage,
      apiURL,
      baseURL,
      characters,
      isFetching,
      isError,
      info,
      fetchData
    ]
  );

  return (
    <DataContext.Provider value={dataValue}>{children}</DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
