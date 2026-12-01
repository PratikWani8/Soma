# soma — Scientific Hazard Methodology

## 1. Physical Dimension Calculation

When ground sampling distance (GSD) is provided via image metadata or mission parameters:

$$\text{physical\_width\_m} = \text{width\_pixels} \times \text{horizontal\_resolution}$$

$$\text{physical\_height\_m} = \text{height\_pixels} \times \text{vertical\_resolution}$$

$$\text{equivalent\_diameter\_m} = \sqrt{\text{physical\_width\_m} \times \text{physical\_height\_m}}$$

### Calibration Integrity Principle
If ground sampling distance is missing or unknown:
- Physical dimensions in meters are marked as `null` / `UNAVAILABLE`.
- Morphometrics are strictly reported in pixel space.
- The system **never fabricates** real-world dimensions or guesses lunar focal length.

---

## 2. Terrain Grid Allocation

1. The target orbital image is partitioned into a uniform $20 \times 20$ grid ($400$ spatial cells).
2. Each detected boulder is allocated to a cell based on its centroid coordinate:
   $$\text{col} = \left\lfloor \frac{C_x}{\text{cell\_width}} \right\rfloor, \quad \text{row} = \left\lfloor \frac{C_y}{\text{cell\_height}} \right\rfloor$$
3. When GSD is calibrated, cell ground area in square meters is computed:
   $$\text{Cell\_Area} = (\text{cell\_width} \times \text{GSD}_h) \times (\text{cell\_height} \times \text{GSD}_v)$$
4. Physical boulder density is computed:
   $$\text{Density} = \frac{\text{Boulder Count}}{\text{Cell\_Area}} \quad (\text{boulders / m}^2)$$

---

## 3. Hazard Scoring Equation

The composite hazard score ($0$ to $100$) integrates three normalized risk factors:

$$\text{Hazard\_Score} = 100 \times \left( w_{\text{size}} \cdot R_{\text{size}} + w_{\text{density}} \cdot R_{\text{density}} + w_{\text{proximity}} \cdot R_{\text{proximity}} \right)$$

Where:
- $w_{\text{size}} + w_{\text{density}} + w_{\text{proximity}} = 1.0$

### Risk Components:
1. **Size Risk ($R_{\text{size}}$)**:
   $$R_{\text{size}} = \min\left(1.0, \frac{D_{\max}}{\text{Critical\_Boulder\_Diameter}}\right)$$
2. **Density Risk ($R_{\text{density}}$)**:
   $$R_{\text{density}} = \min\left(1.0, \frac{\text{Density}}{\text{Max\_Acceptable\_Density}}\right)$$
3. **Proximity Risk ($R_{\text{proximity}}$)**:
   Gradient of obstacle clustering in adjacent 8-neighbor cells.

---

## 4. Vehicle Operational Profiles

### A. Lander Profile
- **Target**: Apollo / Artemis human or robotic landing legs.
- **Critical Boulder Diameter**: $1.20\text{ m}$ (causes vehicle tip-over on touchdown).
- **Max Acceptable Density**: $0.015\text{ boulders/m}^2$.
- **Exclusion Radius**: $15.0\text{ m}$.
- **Default Weights**: Size: $0.50$, Density: $0.35$, Proximity: $0.15$.

### B. Rover Profile
- **Target**: Wheeled exploration rovers (e.g. VIPER, LRV).
- **Critical Boulder Diameter**: $0.45\text{ m}$ (wheel clearance limit).
- **Max Acceptable Density**: $0.030\text{ boulders/m}^2$.
- **Traversability Margin**: $5.0\text{ m}$.
- **Default Weights**: Size: $0.40$, Density: $0.45$, Proximity: $0.15$.

### C. Custom Profile
User-defined weights and thresholds for novel exploration architectures.

---

## 5. Classification Boundaries
- **SAFE (0 – 29)**: Green (`#55A878`). Low boulder count, no critical obstacles.
- **CAUTION (30 – 59)**: Yellow (`#D7A94E`). Moderate density, intermediate boulder sizes.
- **UNSAFE (60 – 100)**: Red (`#D96A5D`). Critical boulders present or dense clustering.

*Disclaimer: Outputs are preliminary engineering assessments for navigation planning, not certified flight safety predictions.*
