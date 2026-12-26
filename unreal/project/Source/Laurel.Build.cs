using UnrealBuildTool;
public class Laurel : ModuleRules
{
    public Laurel(ReadOnlyTargetRules target) : base(target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        PublicDependencyModuleNames.AddRange(new [] {
            "Core", "CoreUObject", "Engine", "ProceduralMeshComponent", "ImageCore", "RenderCore", "RHI"
        });
    }
}
