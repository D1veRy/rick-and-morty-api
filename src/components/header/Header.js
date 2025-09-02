import styled from 'styled-components';
import { Logo } from './Logo';
import { Filter } from '../filter';

export function Header() {
  return (
    <HeaderContainer>
      <Logo />
      <Filter />
    </HeaderContainer>
  );
}

const HeaderContainer = styled.div`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 30px;

  @media (max-width: 950px) and (min-width: 531px) {
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 30px;
    padding: 20px 72px;
  }

  @media (max-width: 530px) {
    flex-direction: column;
    align-items: center;
    gap: 30px;
    padding: 22px 26px;
    max-width: 530px;
    margin: 0 auto;
  }
`;
