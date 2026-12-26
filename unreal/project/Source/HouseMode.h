#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "HouseMode.generated.h"

UCLASS()
class AHouseMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    AHouseMode();
    void BeginPlay() override;
    void Tick(float DeltaSeconds) override;

private:
    UPROPERTY()
    TObjectPtr<class USceneCaptureComponent2D> Capture;
    UPROPERTY()
    TObjectPtr<class USceneCaptureComponent2D> Mirror;
    UPROPERTY()
    TObjectPtr<class UTextureRenderTarget2D> Frame;
    UPROPERTY()
    TObjectPtr<class UTextureRenderTarget2D> Large;
    UPROPERTY()
    TArray<TObjectPtr<class UTextureRenderTarget2D>> Frames;
    UPROPERTY()
    TArray<TObjectPtr<class UTextureRenderTarget2D>> LargeFrames;
    void SelectFrame(int32 Width);
    FString LastRequest;
};
