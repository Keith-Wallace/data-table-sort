import { useEffect, useCallback, useState } from "react";
import type { ChangeEvent, MouseEvent } from "react";
import { FaLongArrowAltDown, FaLongArrowAltUp } from "react-icons/fa";
import {
  PiCaretLineLeft,
  PiCaretLeft,
  PiCaretLineRight,
  PiCaretRight,
  PiMagnifyingGlass,
} from "react-icons/pi";

import type { City } from "./api/getCities";
import { getCities } from "./api/getCities";

import { RootLayout } from "./features/RootLayout";

import classNames from "classnames";
import styles from "./features/SortableTable/SortableTable.module.scss";

interface pagination {
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
}

const App = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<string | null>(null);
  const [cities, setCities] = useState<City[]>([]);
  const [error, setError] = useState<Error | null>(null);
  const [sortedColumnToggle, setSortedColumnToggle] = useState<string>("");
  const [sortedColumn, setSortedColumn] = useState<number>();
  const [pagination, setPagination] = useState<pagination>({
    currentPage: 1,
    totalPages: 1,
    itemsPerPage: 10,
  });

  const runSearch = useCallback(async (term: string) => {
    try {
      const searchResult = await getCities({ searchTerm: term });
      setSearchResults(
        searchResult.length === null || searchResult.length === 0
          ? "Your search returned no results. Please try again."
          : null,
      );

      setCities(searchResult);
      setPagination((prevPagination) => ({
        ...prevPagination,
        totalPages: Math.ceil(
          searchResult.length / prevPagination.itemsPerPage,
        ),
      }));
    } catch (err) {
      if (err instanceof Error) {
        setError(err);
      } else {
        // Handle non-Error exceptions
        setError(new Error("An unexpected error occurred"));
      }
    }
  }, []);

  useEffect(() => {
    setTimeout(() => {
      runSearch(searchTerm);
    }, 150);
  }, [runSearch, searchTerm]);

  const onSearchTermChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.currentTarget.value);
  };

  type UserData = {
    [key: string]: string;
  };

  const columnKeyMap: UserData = {
    City: "name",
    Country: "country",
    "ISO Code": "countryIso3",
    Capital: "capital",
    Population: "population",
  };

  const renderTableHeader = () => {
    return (
      <thead>
        <tr>
          {Object.keys(columnKeyMap).map((columnName, columnIndex) => (
            <th
              key={columnName}
              scope="col"
              onClick={sortCities}
              className={classNames(
                sortedColumn === columnIndex &&
                  sortedColumnToggle === "sortAscending"
                  ? styles.sortAscending
                  : "",
                sortedColumn === columnIndex &&
                  sortedColumnToggle === "sortDescending"
                  ? styles.sortDescending
                  : "",
              )}
            >
              <span>{columnName}</span>
              {renderFilterIcon()}
            </th>
          ))}
        </tr>
      </thead>
    );
  };

  const sortCities = (event: MouseEvent<HTMLTableCellElement>) => {
    const tableColumnElement = event.target as HTMLInputElement;
    const columnName = tableColumnElement.innerText;
    const cityKey = columnKeyMap[columnName] as keyof City;

    if (!sortedColumnToggle) {
      setSortedColumnToggle("sortAscending");
      setSortedColumn(
        Object.keys(columnKeyMap).findIndex((key) => key === columnName),
      );
      setCities((prevCities) =>
        [...prevCities].sort((a: City, b: City) => {
          return a[cityKey]
            .toLocaleString()
            .localeCompare(b[cityKey].toLocaleString());
        }),
      );
    } else if (sortedColumnToggle === "sortAscending") {
      setSortedColumnToggle("sortDescending");
      setSortedColumn(
        Object.keys(columnKeyMap).findIndex((key) => key === columnName),
      );
      setCities((prevCities) =>
        [...prevCities].sort((a: City, b: City) =>
          b[cityKey]
            .toLocaleString()
            .localeCompare(a[cityKey].toLocaleString()),
        ),
      );
    } else {
      setSortedColumnToggle("");
      setSortedColumn(0);
      runSearch(searchTerm);
    }
  };

  const renderFilterIcon = () => {
    return (
      <div>
        <FaLongArrowAltUp />
        <FaLongArrowAltDown />
      </div>
    );
  };

  const handlePaginationAction = (action: number) => {
    if (action < 1 || action > pagination.totalPages) {
      return;
    }

    setPagination((prevpagination) => ({
      ...prevpagination,
      currentPage: action,
    }));
  };

  const handlePageSizeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const newItemsPerPage = parseInt(event.currentTarget.value, 10);

    setPagination((prevpagination) => ({
      ...prevpagination,
      itemsPerPage: newItemsPerPage,
      totalPages: Math.ceil(cities.length / newItemsPerPage),
    }));
  };

  return (
    <RootLayout>
      <h1>City List</h1>
      <form>
        <label htmlFor="search" className={styles.visuallyHidden}>
          Search for a city
        </label>
        <input
          id="search"
          name="search"
          type="text"
          placeholder="Search for a city"
          value={searchTerm}
          onChange={onSearchTermChange}
        />
        <PiMagnifyingGlass />
      </form>
      {error ? (
        <div className={styles.errorMessage}>{`Eek! ${error.message}`}</div>
      ) : (
        <>
          {searchResults && (
            <div className={styles.errorMessage}>{searchResults}</div>
          )}
          <div className={styles.tableContainer}>
            <table>
              <caption className={styles.visuallyHidden}>
                Search Data Table
              </caption>
              {renderTableHeader()}
              <tbody>
                {cities.map(
                  (cityData, index) =>
                    index < pagination.itemsPerPage * pagination.currentPage &&
                    index >=
                      pagination.itemsPerPage *
                        (pagination.currentPage - 1) && (
                      <tr key={cityData.id}>
                        <td>{cityData.name}</td>
                        <td>{cityData.country}</td>
                        <td>{cityData.countryIso3}</td>
                        <td>{cityData.capital}</td>
                        <td>{cityData.population.toLocaleString()}</td>
                      </tr>
                    ),
                )}
              </tbody>
            </table>
          </div>
          <div className={styles.pagination}>
            <div className={styles.paginationPageSize}>
              <label htmlFor="records-per-page">Per page:</label>
              <select
                name="records-per-page"
                id="records-per-page"
                onChange={handlePageSizeChange}
              >
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
                <option value="100">100</option>
              </select>
            </div>
            <div className={styles.paginationButtons}>
              <span>{pagination.currentPage}</span>
              <div
                className={styles.paginationButtonFirstPage}
                onClick={() => handlePaginationAction(1)}
              >
                <PiCaretLineLeft />
              </div>
              <div
                className={styles.paginationButtonPreviousPage}
                onClick={() =>
                  handlePaginationAction(pagination.currentPage - 1)
                }
              >
                <PiCaretLeft />
              </div>
              <div
                className={styles.paginationButtonNextPage}
                onClick={() =>
                  handlePaginationAction(pagination.currentPage + 1)
                }
              >
                <PiCaretRight />
              </div>
              <div
                className={styles.paginationButtonLastPage}
                onClick={() => handlePaginationAction(pagination.totalPages)}
              >
                <PiCaretLineRight />
              </div>
            </div>
          </div>
        </>
      )}
    </RootLayout>
  );
};

export default App;
