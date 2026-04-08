export function TableHead(tableHeadProps: { columnNames: string[] }) {
  return (
    <thead>
      <tr>
        {tableHeadProps.columnNames.map((columnName, index) => (
          <th key={index} scope="col" {...tableHeadProps}>
            {columnName}
          </th>
        ))}
      </tr>
    </thead>
  );
}
