import { useSearch } from "@tanstack/react-router";
import type { Program } from "../../services/programs/types";
import { useSchools } from "../../services/schools/hooks";
import type { School } from "../../services/schools/types";

export default function Schools() {
  const filter = useSearch({ from: "/schools/" });
  const { data, isLoading, error } = useSchools(filter);

  return (
    <>
      {isLoading && <p>Loading...</p>}
      {error && <p>Error: {error.message}</p>}
      {data?.map((s: School) => (
        <p>
          {s.name} -{" "}
          {s.programs.map((p: Program) => (
            <p>
              {" "}
              {p.name} - {p.mean}{" "}
            </p>
          ))}
        </p>
      ))}
    </>
  );
}