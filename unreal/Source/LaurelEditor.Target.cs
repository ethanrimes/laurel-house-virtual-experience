using UnrealBuildTool;
public class LaurelEditorTarget : TargetRules
{
    public LaurelEditorTarget(TargetInfo target) : base(target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.Latest;
        ExtraModuleNames.Add("Laurel");
    }
}
