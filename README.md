# FactoVLA

[Project website](https://tiansiyu-tj.github.io/FactoVLA/) · [中文演示](https://tiansiyu-tj.github.io/FactoVLA/?lang=zh) · [训练示范与泛化测试导览](https://tiansiyu-tj.github.io/FactoVLA/guide/)

FactoVLA is a vision–language–action policy for robot manipulation. These paired simulation videos explore how a robot follows new combinations of instructions and transfers actions to new objects.

- [PrimBind](https://tiansiyu-tj.github.io/FactoVLA/#primbind) covers new combinations, unseen action–object pairs, and both changes together. Compare [pushing red into yellow](https://tiansiyu-tj.github.io/FactoVLA/#push-red) and [pushing yellow into red](https://tiansiyu-tj.github.io/FactoVLA/#push-yellow) with [pushing blue into yellow](https://tiansiyu-tj.github.io/FactoVLA/#joint).
- [LIBERO-Goal+PRO](https://tiansiyu-tj.github.io/FactoVLA/#libero) compares demonstrated and new instructions on held-out layouts, including two- and three-stage manipulation tasks. In the separate [plate push](https://tiansiyu-tj.github.io/FactoVLA/#g5), both policies meet the LIBERO-Pro Object goal for five consecutive steps. In the [cream cheese push](https://tiansiyu-tj.github.io/FactoVLA/#p5), FactoVLA pushes the cheese into position and also touches the plate. The gripper contact is visible in the full comparison.

Each video shows FactoVLA on the left and fully fine-tuned π₀.₅ on the right. Both receive the same instruction and start from the same scene. The clips are selected examples. See the [selection notes](https://tiansiyu-tj.github.io/FactoVLA/#method) for details.

The project page is a static site. To preview it locally, serve the repository root with an HTTP server supporting byte ranges. The Inter and Manrope font licenses are included in [assets/fonts](assets/fonts).
