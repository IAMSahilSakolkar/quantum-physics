export const UNITS: Record<string, { key: string; hint: string; topics: [string, string][] }> = {
"Electronic materials": { key: "2", hint: "Unit 2", topics: [
["Free electron theory", "Classical theory treats electrons like gas molecules and explains Ohm's law, but not semiconductors or insulators. Sommerfeld's 1928 quantum theory quantises their energies."],
["Kronig-Penney model", "Electrons move in a periodic potential, V(x) = V(x + a). Solving it gives allowed bands separated by gaps."],
["Density of states", "In a 3D solid it is proportional to √E."],
["Fermi level", "Occupation probability f(E) = 1 / (1 + e^((E − EF)/kT)). In metals EF is the highest level filled at 0 K."],
["Direct and indirect gaps", "Direct: band edges at the same k (GaAs, InP). Indirect: different k, so phonons take part (Si, Ge)."]] },
"Semiconductors": { key: "3", hint: "Unit 3", topics: [
["Intrinsic", "Electrons and holes are equal in number: n = p = ni. Conductivity σ = ni e (μe + μh)."],
["Doping", "Group V donors (P, As, Sb) give n-type. Group III acceptors such as Al give p-type."],
["Law of mass action", "n0 p0 = ni² at equilibrium."],
["Drift and diffusion", "Drift comes from an electric field. Diffusion comes from a concentration difference."],
["Hall effect", "A magnetic field pushes carriers sideways. The sign of the Hall coefficient shows the carrier type."]] },
"Light and matter": { key: "4", hint: "Unit 4", topics: [
["Three processes", "Absorption, spontaneous emission and stimulated emission."],
["Excitons", "Bound electron-hole pairs. Frenkel: tight, about 1 nm. Wannier-Mott: loose, about 10 nm."],
["Fluorescence and phosphorescence", "Fluorescence is spin-allowed and fast. Phosphorescence needs a spin flip and is delayed."],
["LEDs and solar cells", "An LED is forward biased and emits λ(nm) ≈ 1240 / Eg(eV). A solar cell works with no bias."],
["Laser", "Light Amplification by Stimulated Emission of Radiation. Stimulated photons match in phase, wavelength and direction."]] },
"Superconductivity": { key: "5", hint: "Unit 5", topics: [
["Two properties", "Below Tc: zero resistance and perfect diamagnetism (Meissner effect)."],
["Critical values", "Hc(T) = Hc(0)[1 − (T/Tc)²]. Too much current also destroys the state."],
["BCS theory", "Electrons form Cooper pairs through lattice vibrations. Gap: 2Δ = 3.52 k Tc."],
["London depth", "H(x) = H(0) e^(−x/λ)."],
["Type I and II", "Type I has one critical field (Pb, Sn, Hg). Type II has two (Nb-Ti, Nb-Sn)."],
["Applications", "SQUIDs, Josephson junctions, MRI, maglev trains and qubits."]] } };
