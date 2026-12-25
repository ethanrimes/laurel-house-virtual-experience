#include "HouseMode.h"
#include "ProceduralMeshComponent.h"
#include "Components/SceneCaptureComponent2D.h"
#include "Engine/TextureRenderTarget2D.h"
#include "ImageUtils.h"
#include "Materials/Material.h"
#include "Materials/MaterialExpressionCustom.h"
#include "Materials/MaterialExpressionVertexColor.h"
#include "Materials/MaterialExpressionTextureCoordinate.h"
#include "Materials/MaterialExpressionWorldPosition.h"
#include "Materials/MaterialExpressionPixelNormalWS.h"
#include "Materials/MaterialExpressionCameraVectorWS.h"
#include "Materials/MaterialExpressionTime.h"
#include "Materials/MaterialExpressionTextureObject.h"
#include "Materials/MaterialExpressionScreenPosition.h"
#include "Engine/Texture2D.h"
#include "CanvasTypes.h"
#include "CanvasItem.h"
#include "RenderingThread.h"
#include "TextureResource.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl, Laurel, "Laurel");

AHouseMode::AHouseMode()
{
    PrimaryActorTick.bCanEverTick = true;
    DefaultPawnClass = nullptr;
}

#if WITH_EDITOR
// The offscreen editor hosts the renderer. Build the material graph from the shared surface IDs.
static UMaterial* HouseMaterial(UTexture* Atlas, UTexture* Reflection, bool Glass=false)
{
    UMaterial* Material = NewObject<UMaterial>(GetTransientPackage());
    Material->SetShadingModel(MSM_Unlit);
    Material->TwoSided = true;
    if (Glass) Material->BlendMode = BLEND_Translucent;
    auto* Shader = NewObject<UMaterialExpressionCustom>(Material);
    Material->GetExpressionCollection().AddExpression(Shader);
    Shader->Inputs.Reset();
    auto Input = [&](FName Name, UMaterialExpression* Expression)
    {
        Material->GetExpressionCollection().AddExpression(Expression);
        FCustomInput& Entry = Shader->Inputs.AddDefaulted_GetRef();
        Entry.InputName = Name;
        Entry.Input.Connect(0,Expression);
    };
    Input(TEXT("Tint"), NewObject<UMaterialExpressionVertexColor>(Material));
    Input(TEXT("Surface"), NewObject<UMaterialExpressionTextureCoordinate>(Material));
    Input(TEXT("Pos"), NewObject<UMaterialExpressionWorldPosition>(Material));
    Input(TEXT("Norm"), NewObject<UMaterialExpressionPixelNormalWS>(Material));
    Input(TEXT("Eye"), NewObject<UMaterialExpressionCameraVectorWS>(Material));
    Input(TEXT("Seconds"), NewObject<UMaterialExpressionTime>(Material));
    Input(TEXT("ScreenUV"), NewObject<UMaterialExpressionScreenPosition>(Material));
    auto* Sheet = NewObject<UMaterialExpressionTextureObject>(Material);
    Sheet->Texture = Atlas;
    Input(TEXT("Sheet"), Sheet);
    auto* Pool = NewObject<UMaterialExpressionTextureObject>(Material);
    Pool->Texture = Reflection;
    Input(TEXT("Pool"), Pool);
    FFileHelper::LoadFileToString(Shader->Code, *(FPaths::ProjectDir() / TEXT("House.hlsl")));
    Shader->OutputType = CMOT_Float3;
    Material->GetEditorOnlyData()->EmissiveColor.Connect(0,Shader);
    if (Glass)
    {
        auto* Opacity = NewObject<UMaterialExpressionCustom>(Material);
        Material->GetExpressionCollection().AddExpression(Opacity);
        Opacity->Inputs.Reset();
        // The same position, normal and eye inputs as the surface shader.
        for (const FCustomInput& Entry : Shader->Inputs)
            if (Entry.InputName==TEXT("Pos") || Entry.InputName==TEXT("Norm") || Entry.InputName==TEXT("Eye")) Opacity->Inputs.Add(Entry);
        FFileHelper::LoadFileToString(Opacity->Code, *(FPaths::ProjectDir() / TEXT("Glass.hlsl")));
        Opacity->OutputType = CMOT_Float1;
        Material->GetEditorOnlyData()->Opacity.Connect(0,Opacity);
    }
    Material->PreEditChange(nullptr);
    Material->PostEditChange();
    return Material;
}
#endif

#pragma pack(push,1)
struct FHouseVertex
{
    int16 X,Y,Z;
    int8 NX,NY,NZ;
    uint8 R,G,B,Style;
};
#pragma pack(pop)

void AHouseMode::BeginPlay()
{
    Super::BeginPlay();
    TArray<uint8> Bytes;
    if (!FFileHelper::LoadFileToArray(Bytes, *(FPaths::ProjectDir() / TEXT("house.bin"))) || Bytes.Num()<8)
    {
        UE_LOG(LogTemp,Error,TEXT("Missing house.bin"));
        return;
    }
    const uint32 Count = *reinterpret_cast<const uint32*>(Bytes.GetData());
    const uint32 IndexCount = *reinterpret_cast<const uint32*>(Bytes.GetData()+4);
    if (8ull+13ull*Count+4ull*IndexCount != uint64(Bytes.Num())) return;
    const auto* Data = reinterpret_cast<const FHouseVertex*>(Bytes.GetData()+8);
    TArray<FVector> Vertices, Normals;
    TArray<FColor> Colors;
    TArray<FVector2D> UV;
    TArray<int32> Indices;
    for (uint32 I=0; I<Count; ++I)
    {
        const FHouseVertex& V=Data[I];
        Vertices.Emplace((V.X+27000)*.1, (V.Y+20000)*.1, V.Z*.1);
        Normals.Emplace(V.NX/127.,V.NY/127.,V.NZ/127.);
        Colors.Emplace(V.R,V.G,V.B,255);
        UV.Emplace(V.Style,0.);
    }
    Indices.SetNumUninitialized(IndexCount);
    FMemory::Memcpy(Indices.GetData(),Data+Count,IndexCount*4);
    for (int32 I=0; I<Indices.Num(); I+=3) Swap(Indices[I],Indices[I+2]);
    auto* Model=GetWorld()->SpawnActor<AActor>();
    auto* Mesh=NewObject<UProceduralMeshComponent>(Model);
    Model->SetRootComponent(Mesh);
    Mesh->RegisterComponent();
    // Keep the floor out of the mirrored view, including the edge of the pool itself.
    auto* Floor=NewObject<UProceduralMeshComponent>(Model);
    Floor->RegisterComponent();
    auto* Glazing=NewObject<UProceduralMeshComponent>(Model);
    Glazing->RegisterComponent();
    TArray<int32> Deck, Building, Glass;
    for (int32 I=0; I<Indices.Num(); I+=3)
    {
        const uint8 Style=Data[Indices[I]].Style;
        auto& Section = Style==22 ? Glass : Style==5 || Style==9 || Style==8 || Style==32 ? Deck : Building;
        Section.Append(&Indices[I],3);
    }
    Mesh->CreateMeshSection(0,Vertices,Building,Normals,UV,Colors,TArray<FProcMeshTangent>(),false);
    Floor->CreateMeshSection(0,Vertices,Deck,Normals,UV,Colors,TArray<FProcMeshTangent>(),false);
    Glazing->CreateMeshSection(0,Vertices,Glass,Normals,UV,Colors,TArray<FProcMeshTangent>(),false);
    auto* Reflection=NewObject<UTextureRenderTarget2D>(this);
    Reflection->InitCustomFormat(1440,900,PF_B8G8R8A8,true);
    Reflection->UpdateResourceImmediate(true);
#if WITH_EDITOR
    auto* Atlas=FImageUtils::ImportFileAsTexture2D(FPaths::ProjectDir() / TEXT("estate.jpg"));
    if (!Atlas) { UE_LOG(LogTemp,Error,TEXT("Missing estate.jpg")); return; }
    Mesh->SetMaterial(0,HouseMaterial(Atlas,Atlas));
    Floor->SetMaterial(0,HouseMaterial(Atlas,Reflection));
    Glazing->SetMaterial(0,HouseMaterial(Atlas,Atlas,true));
#endif
    Capture=NewObject<USceneCaptureComponent2D>(Model);
    Capture->bCaptureEveryFrame=false;
    Capture->bCaptureOnMovement=false;
    Capture->CaptureSource=SCS_FinalColorLDR;
    Capture->ShowFlags.SetMotionBlur(false);
    Capture->ShowFlags.SetTemporalAA(false);
    Capture->ShowFlags.SetEyeAdaptation(false);
    Capture->ShowFlags.SetFog(false);
    // The surface shader already produces the finished color. Vignette, bloom
    // and color grading would make this picture differ from the walking view.
    Capture->ShowFlags.SetVignette(false);
    Capture->ShowFlags.SetBloom(false);
    auto& Look=Capture->PostProcessSettings;
    Look.bOverride_ToneCurveAmount=Look.bOverride_BloomIntensity=Look.bOverride_VignetteIntensity=true;
    Look.bOverride_BlueCorrection=Look.bOverride_ExpandGamut=true;
    Look.ToneCurveAmount=Look.BloomIntensity=Look.VignetteIntensity=Look.BlueCorrection=Look.ExpandGamut=0.f;
    SelectFrame(1440);
    Capture->RegisterComponent();
    Mirror=NewObject<USceneCaptureComponent2D>(Model);
    Mirror->bCaptureEveryFrame=false;
    Mirror->bCaptureOnMovement=false;
    Mirror->CaptureSource=SCS_FinalColorLDR;
    Mirror->ShowFlags=Capture->ShowFlags;
    Mirror->PostProcessSettings=Capture->PostProcessSettings;
    Mirror->TextureTarget=Reflection;
    Mirror->HideComponent(Floor);
    Mirror->RegisterComponent();
    UE_LOG(LogTemp,Display,TEXT("Laurel ready with %d vertices"),Count);
}

// Draw at twice the output size and average down to smooth the edges.
// Each picture size keeps its own pair of targets.
void AHouseMode::SelectFrame(int32 Width)
{
    static const int32 Sizes[]={1440,1920,2560,2880};
    int32 Size=Sizes[0];
    for (int32 S : Sizes) if (Width>=S) Size=S;
    if (Frame && Frame->SizeX==Size) return;
    auto Find=[&](TArray<TObjectPtr<UTextureRenderTarget2D>>& Pool, int32 W, float Gamma)
    {
        for (auto& T : Pool) if (T->SizeX==W) return T.Get();
        auto* T=NewObject<UTextureRenderTarget2D>(this);
        T->Filter=TF_Bilinear;
        T->InitCustomFormat(W,W*5/8,PF_B8G8R8A8,true);
        T->TargetGamma=Gamma;
        T->UpdateResourceImmediate(true);
        Pool.Add(T);
        return T;
    };
    Large=Find(LargeFrames,Size*2,2.2f);
    Frame=Find(Frames,Size,1.f);
    Capture->TextureTarget=Large;
}

void AHouseMode::Tick(float Dt)
{
    Super::Tick(Dt);
    if (!Capture) return;
    // A test copy can run beside the live one with its own exchange folder.
    static const FString Cache=[]{ FString C=FPlatformMisc::GetEnvironmentVariable(TEXT("LAUREL_CACHE")); return C.IsEmpty() ? FString(TEXT("/dev/shm")) : C; }();
    FString Request;
    if (!FFileHelper::LoadFileToString(Request,*(Cache / TEXT("laurel-camera"))) || Request==LastRequest) return;
    LastRequest=Request;
    TArray<FString> Params;
    const int32 Fields=Request.ParseIntoArrayWS(Params);
    if (Fields<6 || Fields>8) return;
    auto Value=[&](int N){ return FCString::Atof(*Params[N]); };
    const float Height=Fields>=7 ? Value(6)*100.f : 158.f;
    SelectFrame(Fields==8 ? FCString::Atoi(*Params[7]) : 1440);
    Capture->SetWorldLocationAndRotation(FVector(Value(1)*100,Value(2)*100,Height),FRotator(Value(4),Value(3)-90,0));
    Capture->FOVAngle=Value(5);
    if (Value(1)>16 && Value(1)<41 && Value(2)>12 && Value(2)<31)
    {
        Mirror->SetWorldLocationAndRotation(FVector(Value(1)*100,Value(2)*100,11.f-Height),FRotator(-Value(4),Value(3)-90,0));
        Mirror->FOVAngle=Value(5);
        Mirror->CaptureScene();
    }
    Capture->CaptureScene();
    {
        FCanvas Canvas(Frame->GameThread_GetRenderTargetResource(),nullptr,GetWorld(),GetWorld()->GetFeatureLevel());
        FCanvasTileItem Tile(FVector2D::ZeroVector,Large->GetResource(),FVector2D(Frame->SizeX,Frame->SizeY),FLinearColor::White);
        Tile.BlendMode=SE_BLEND_Opaque;
        Canvas.DrawItem(Tile);
        Canvas.Flush_GameThread(true);
    }
    TArray<FColor> Pixels;
    if (!Frame->GameThread_GetRenderTargetResource()->ReadPixels(Pixels)) return;
    TArray64<uint8> Jpeg;
    FImageView Image(Pixels.GetData(),Frame->SizeX,Frame->SizeY);
    if (FImageUtils::CompressImage(Jpeg,TEXT("jpg"),Image,88))
    {
        FFileHelper::SaveArrayToFile(Jpeg,*(Cache / TEXT("laurel-next")));
        IFileManager::Get().Move(*(Cache / TEXT("laurel.jpg")),*(Cache / TEXT("laurel-next")));
        FFileHelper::SaveStringToFile(Params[0],*(Cache / TEXT("laurel-seq")),FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
    }
}
