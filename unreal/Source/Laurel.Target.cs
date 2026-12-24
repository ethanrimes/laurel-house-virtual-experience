using UnrealBuildTool;
public class LaurelTarget : TargetRules
{
    public LaurelTarget(TargetInfo target) : base(target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.Latest;
        ExtraModuleNames.Add("Laurel");
    }
}
