import { useState, useEffect } from 'react';

const usePagination = (initialPage: number = 1, totalPages: number = 1) => {
  const [currentPage, setCurrentPage] = useState(initialPage);

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => (prev < totalPages ? prev + 1 : prev));
  };

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  return {
    currentPage,
    setCurrentPage,
    handlePreviousPage,
    handleNextPage,
  };
};

export default usePagination;
