import type { Metadata } from "next";
import { CreatePartyForm } from "./create-party-form";

export const metadata: Metadata = {
  title: "Criar festa · comPARTYlhar",
};

export default function NewPartyPage() {
  return <CreatePartyForm />;
}
