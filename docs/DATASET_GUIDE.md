# soma — Dataset Preparation Guide

## 1. Lunar Data Sources

High-resolution lunar surface data is collected by the **Lunar Reconnaissance Orbiter Camera (LROC)** Narrow Angle Camera (NAC) onboard NASA's LRO spacecraft.

### Authoritative Repositories:
1. **NASA Planetary Data System (PDS)**:
   - URL: `https://pds-geosciences.wustl.edu/missions/lro/lroc.htm`
   - Data Products: Calibrated Experiment Data Record (EDR / CDR).
2. **LROC QuickMap**:
   - URL: `https://quickmap.lroc.asu.edu/`
   - High-resolution NAC orthorectified products with sub-meter ground sampling distance ($0.5\text{ m/px}$).
3. **NASA Lunar Boulder Benchmark Annotations**:
   - Publicly released science benchmark catalogs from the Shackleton, Aristarchus, and Mare Crisium landing study sites.

---

## 2. Generating Synthetic Benchmark Tiles

For immediate local verification and automated testing, soma includes a synthetic lunar regolith and boulder synthesizer:

```bash
python ai-engine/datasets/generate_sample_dataset.py
```

This generates:
- Realistic lunar low-albedo regolith backgrounds ($0.08$ albedo).
- Impact crater depression rims.
- Specular illuminated boulder crests with accurate shadow cast geometry.
- Normalized YOLO bounding box annotations (`labels/`).
- Split directories (`train/`, `val/`, `test/`).
