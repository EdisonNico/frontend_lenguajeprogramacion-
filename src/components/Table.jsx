import React from 'react';
import '../styles/tables.css';

const Table = ({ columns, data, actions }) => {
  return (
    <div className="table-responsive">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx}>{col.label}</th>
            ))}
            {actions && <th className="actions-header">Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIdx) => (
            <tr key={row.id || rowIdx}>
              {columns.map((col, colIdx) => (
                <td key={colIdx}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
              {actions && (
                <td className="actions-cell">
                  {actions.map((action, i) => {
                    // Si la acción tiene un handler condicional, lo ejecutamos
                    const handler = () => action.handler(row);
                    return (
                      <button
                        key={i}
                        className={`action-btn ${action.className}`}
                        onClick={handler}
                        title={action.label || ''}
                      >
                        {action.icon}
                      </button>
                    );
                  })}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;