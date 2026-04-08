export function TableBody(tableBodyProps: { tableData: string[][] }) {
  return (
    <tbody>
      {tableBodyProps.tableData.map((row, index) => (
        <tr key={index}>
          {row.map((cell, cellIndex) => (
            <td key={cellIndex}>{cell}</td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}
