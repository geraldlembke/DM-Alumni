import { oeffentlicherSchluessel } from "./schluessel"

function jwt(rolle: string) {
  const teil = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, "")
  return `${teil({ alg: "HS256" })}.${teil({ role: rolle, iss: "supabase" })}.signatur`
}

describe("oeffentlicherSchluessel", () => {
  it("lässt öffentliche Schlüssel durch", () => {
    expect(oeffentlicherSchluessel(jwt("anon"))).toBe(jwt("anon"))
    expect(oeffentlicherSchluessel("sb_publishable_abc")).toBe("sb_publishable_abc")
  })

  it("verweigert geheime Schlüssel in der öffentlichen Variable", () => {
    expect(() => oeffentlicherSchluessel(jwt("service_role"))).toThrow("enthält einen geheimen Schlüssel")
    expect(() => oeffentlicherSchluessel("sb_secret_abc")).toThrow("enthält einen geheimen Schlüssel")
  })

  it("meldet einen fehlenden Schlüssel", () => {
    expect(() => oeffentlicherSchluessel(undefined)).toThrow("fehlt")
  })
})
