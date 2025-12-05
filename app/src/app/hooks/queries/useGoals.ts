import { useAccount } from './useAccount';

export function useGoals() {
  const { account, loadAccount } = useAccount();

  return {
    goals: account?.goal,
    isLoading: !account,
    refetch: loadAccount,
  };
}

