import { TableBody, TableHead } from "./index";

import styles from "./SortableTable.module.scss";

interface TableProps {
  captionText: string;
  tableHeadProps: {
    columnNames: string[];
  };
  tableBodyProps: {
    tableData: string[][];
  };
}

export function Table(tableProps: TableProps) {
  const { captionText, tableHeadProps, tableBodyProps } = tableProps;

  return (
    <table className={styles.table}>
      {captionText && (
        <caption className={styles.visuallyHidden}>{captionText}</caption>
      )}
      <TableHead {...tableHeadProps} />
      <TableBody {...tableBodyProps} />
    </table>
  );
}
