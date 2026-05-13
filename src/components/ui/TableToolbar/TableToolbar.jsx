import Button from "../Button/Button";
import styles from "./TableToolbar.module.scss";

function TableToolbar({
  searchValue,
  searchLabel = "Buscar",
  searchPlaceholder = "Buscar...",
  onSearchChange,
  actions = [],
  children,
}) {
  return (
    <section className={styles.toolbar}>
      <div className={styles.searchGroup}>
        <label htmlFor="table-toolbar-search">{searchLabel}</label>
        <input
          id="table-toolbar-search"
          type="search"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(event) => onSearchChange?.(event.target.value)}
        />
      </div>

      {children && <div className={styles.extra}>{children}</div>}

      {!!actions.length && (
        <div className={styles.actions}>
          {actions.map((action) => (
            <Button
              key={action.label}
              variant={action.variant || "secondary"}
              size="md"
              onClick={action.onClick}
              disabled={action.disabled}
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </section>
  );
}

export default TableToolbar;
