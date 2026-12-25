# FactoVLA

[Project website](https://tiansiyu-tj.github.io/FactoVLA/) · [中文演示](https://tiansiyu-tj.github.io/FactoVLA/?lang=zh) · [训练任务与泛化测试导览](https://tiansiyu-tj.github.io/FactoVLA/guide/)

FactoVLA is a vision–language–action policy for robot manipulation. The site pairs recorded simulation trials and lists the eight training instructions and demonstration counts for each benchmark. The cover follows a robot placing a patterned bowl in the top drawer in LIBERO.

## FactoBench

[Training](https://tiansiyu-tj.github.io/FactoVLA/#factobench-train) · [24 held-out instructions](https://tiansiyu-tj.github.io/FactoVLA/#factobench-demos) · [Results](https://tiansiyu-tj.github.io/FactoVLA/#factobench-results)

The training set contains 400 demonstrations of eight instructions. The main test covers eight demonstrated instructions and 24 new ones. Each is evaluated on 25 layouts with three rollouts per layout. The 32-task table uses red and yellow push targets.

## Sparse LIBERO-Goal+PRO

[Training](https://tiansiyu-tj.github.io/FactoVLA/#libero-train) · [Paired videos](https://tiansiyu-tj.github.io/FactoVLA/#libero-demos) · [25-shot results](https://tiansiyu-tj.github.io/FactoVLA/#libero-results)

Each method receives 25 demonstrations per instruction, with eight instructions in total. We hold out 38 kitchen layouts. Each layout is used for two demonstrated instructions and six new instructions. We report aggregate strict success rates from all 304 trials per policy.

## Reading the results and videos

**Overall** includes every test trial. **Overall generalization** includes only trials on instructions never demonstrated in full during training. This covers 24 of 32 instructions in FactoBench and six of eight in LIBERO-Goal+PRO.

The left and right policies start from the same state with the same instruction. Each pair is a selected example. The aggregate tables include every trial in the selected split. On FactoBench, the videos and results table use different fully fine-tuned π₀.₅ checkpoints. The [cream cheese push](https://tiansiyu-tj.github.io/FactoVLA/#p5) shows plate contact. The drawer-to-stove video uses separate FactoVLA weights trained on the same demonstrations. The results table uses a single checkpoint per method for all eight tasks.

The static pages require no build step. Serve this directory over HTTP with byte ranges for seeking. Data and playback work locally without a model server. Inter and Manrope licenses are included in [assets/fonts](assets/fonts).
