import styled from 'styled-components';
import { useEffect, useState, useCallback } from 'react';
import { useData } from './providers';

export function Pagination() {
  const [pages, setPages] = useState([]);
  const { baseURL, info, activePage, setActivePage, setApiURL } = useData();

  const lastPage = pages.length - 1;

  const pageClickHandler = useCallback(
    (index) => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActivePage(index);
      setApiURL(pages[index]);
    },
    [pages, setActivePage, setApiURL]
  );

  const handleFirstPage = useCallback(() => pageClickHandler(0), [
    pageClickHandler
  ]);
  const handlePrevPage = useCallback(() => pageClickHandler(activePage - 1), [
    pageClickHandler,
    activePage
  ]);
  const handleNextPage = useCallback(() => pageClickHandler(activePage + 1), [
    pageClickHandler,
    activePage
  ]);
  const handleLastPage = useCallback(() => pageClickHandler(lastPage), [
    pageClickHandler,
    lastPage
  ]);

  useEffect(() => {
    if (info.pages) {
      const createdPages = Array.from({ length: info.pages }, (_, i) => {
        const URLWithPage = new URL(baseURL);

        URLWithPage.searchParams.set('page', i + 1);

        return URLWithPage.toString();
      });

      setPages(createdPages);
    }
  }, [info.pages, baseURL]);

  if (pages.length <= 1) return null;

  return (
    <StyledPagination>
      {activePage > 0 && (
        <>
          {activePage > 1 && (
            <>
              <Page onClick={handleFirstPage}>« First</Page>
              <Ellipsis>...</Ellipsis>
            </>
          )}

          <Page onClick={handlePrevPage}>{activePage}</Page>
        </>
      )}

      <Page active>{activePage + 1}</Page>

      {activePage < pages.length - 1 && (
        <>
          <Page onClick={handleNextPage}>{activePage + 2}</Page>

          {activePage < pages.length - 2 && (
            <>
              <Ellipsis>...</Ellipsis>
              <Page onClick={handleLastPage}>Last »</Page>
            </>
          )}
        </>
      )}
    </StyledPagination>
  );
}

const StyledPagination = styled.div`
  width: 100%;
  text-align: center;
`;

const Page = styled.span`
  color: #fff;
  font-size: 18px;
  padding: 5px;
  cursor: pointer;
  transition: color 0.2s;
  ${({ active }) => active && 'color: #83bf46'};

  &:hover {
    color: #83bf46;
  }
`;

const Ellipsis = styled(Page)`
  cursor: default;

  &:hover {
    color: #fff;
  }
`;
