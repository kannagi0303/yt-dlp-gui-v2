// SunoLibrary. Optical profile from src/glass.rs and src/style.rs.
// Distances are logical pixels, texture coordinates are physical pixels.
float glass_height(float t) {
    float x = 1.0-t;
    return sqrt(sqrt(saturate(1.0-x*x*x*x)));
}
float2 glass_ring(float t, float bezel, float limit, bool thin) {
    float thickness=bezel*(thin ? 0.92 : 1.95);
    float h=glass_height(t);
    float slope=(glass_height(min(t+0.001,1.0))-h)*1000.0*thickness/bezel;
    // sin(atan(slope)), then tan(asin(sin_i / ior)).
    float sin_t=slope*rsqrt(1.0+slope*slope)/(thin ? 1.5 : 1.62);
    float bend=h*thickness*(slope-sin_t*rsqrt(1.0-sin_t*sin_t));
    float x=1.0-t;
    return float2(limit*tanh(min(bend/limit,8.0)),floor(255.0-(thin ? 30.0 : 48.0)*x*x*x)/255.0);
}
float2 glass_optics(float t,float bezel,float limit,bool thin) {
    float2 ends;
    if(thin) {
        ends=t<0.05 ? float2(0,0.05) : t<0.18 ? float2(0.05,0.18) :
            t<0.4 ? float2(0.18,0.4) : t<0.65 ? float2(0.4,0.65) : float2(0.65,1);
    } else {
        ends=t<0.05 ? float2(0,0.05) : t<0.15 ? float2(0.05,0.15) :
            t<0.25 ? float2(0.15,0.25) : t<0.36 ? float2(0.25,0.36) :
            t<0.48 ? float2(0.36,0.48) : t<0.66 ? float2(0.48,0.66) :
            t<0.84 ? float2(0.66,0.84) : float2(0.84,1);
    }
    return lerp(glass_ring(ends.x,bezel,limit,thin),glass_ring(ends.y,bezel,limit,thin),
        saturate((t-ends.x)/(ends.y-ends.x)));
}

// Symmetric 7-tap weights sum to 32 along each axis.
float frost_weight(int offset) {
    int d=abs(offset);
    return d==0 ? 10.0 : d==1 ? 7.0 : d==2 ? 3.0 : 1.0;
}

float4 glass_fragment(Quad q,float2 pos) {
    uint kind=batch_pad.x & 255u;
    bool day=(batch_pad.x & (1u<<24))!=0;
    float dpi=asfloat(batch_pad.z);
    float2 extent=q.bounds.size/dpi;
    float span=min(extent.x,extent.y);
    float radius=min(asfloat(batch_pad.y),span*0.5);
    float2 p=(pos-q.bounds.origin)/dpi-extent*0.5;
    float2 v=abs(p)-extent*0.5+radius;
    float2 external=max(v,0.0);
    float depth=radius-length(external)-min(0.0,max(v.x,v.y));
    float coverage=saturate(depth*dpi+0.5);
    bool field=kind==10 || kind==11;
    bool inset=kind==3;
    bool thin=kind==1 || inset || kind==6 || kind==7 || kind==9 || field;
    bool floating=kind==5 || kind==6 || kind==9;
    // Material sets the lens width. Only opposing edges limit its reach.
    float bezel=min(thin ? 5.0 : 8.0,span*0.5);
    if(kind==6) bezel=min(2.0,bezel);
    bool crystal=day && (kind==2 || kind==4 || kind==8);
    if(crystal) bezel=min(4.0,bezel);
    // The clear center already contains the correct scene.
    if(coverage==0 || (!floating && !field && !inset && depth>=bezel)) discard;
    // Past the corner arc the nearest straight edge supplies the normal.
    float2 edgeNormal=v.x>v.y ? float2(sign(p.x),0) : float2(0,sign(p.y));
    float2 normal=any(v>0.0) ? sign(p)*external/max(length(external),0.0001) : edgeNormal;
    float2 ray=float2(0,1);
    if(kind==9) {
        // Flat pane with rolled horizontal edges, including the flush lower lip.
        float edge=extent.y*0.5-abs(p.y);
        normal=float2(0,sign(p.y));
        if(edge<5.0) ray=glass_optics(saturate(edge/5.0),5.0,4.0,true);
    } else if(depth<bezel) {
        float limit=kind==6 ? 1.5 : (thin || crystal ? 4.0 : span*0.60);
        ray=glass_optics(depth/bezel,bezel,limit,thin);
    }
    float2 origin=max(0.0,floor(floating ? q.bounds.origin : max(q.bounds.origin,q.content_mask.origin)));
    float2 end=min(global_viewport_size,ceil(floating ? q.bounds.origin+q.bounds.size : min(q.bounds.origin+q.bounds.size,q.content_mask.origin+q.content_mask.size)));
    uint w,h;
    t_sprite.GetDimensions(w,h);
    float2 uv=clamp(pos-origin-normal*ray.x*dpi,0.5,max(0.5,end-origin-0.5))/float2(w,h);
    float lod=floating ? clamp(round(log2(10.0*dpi)),3,5) : 0;
    if(kind==5) {
        // Preserve the refracted outline of the scrolling rows while softening
        // their lettering under the player's sharp foreground.
        float frost=lerp(1.5,4.0,smoothstep(0.0,bezel,depth));
        lod=clamp(log2(frost*dpi),0,5);
    }
    float glint=0.0;
    if((inset || field || kind==9) && depth<1.6) {
        float2 pointer=float2(q.background.solid.s,q.background.solid.l)*(extent+64.0)-32.0;
        if(all(pointer>-32.0) && all(pointer<extent+32.0))
            glint=1.0-smoothstep(0.0,96.0,length(pos/dpi-q.bounds.origin/dpi-pointer));
    }
    if(inset) {
        // Fixed recessed tray. Sample only its backdrop, before any items.
        float2 texSize=float2(w,h);
        float2 hi=max(0.5,end-origin-0.5)/texSize;
        float3 haze=t_sprite.SampleLevel(s_sprite,uv,0).rgb*4.0;
        [unroll] for(int i=0;i<4;++i) {
            float2 delta=float2((i&1) ? 1.0 : -1.0,(i&2) ? 1.0 : -1.0);
            float2 tap=clamp(uv+delta*2.0*dpi/texSize,0.5/texSize,hi);
            haze+=t_sprite.SampleLevel(s_sprite,tap,0).rgb;
        }
        float lip=1.0-smoothstep(0.0,1.6,depth);
        float shadow=saturate(-normal.y)*(1.0-smoothstep(0.0,bezel,depth));
        float3 tray=haze*0.125*ray.y*(0.84-0.38*shadow);
        tray+=lip*(0.045+0.035*abs(normal.x)+0.095*saturate(normal.y)+0.08*glint);
        if(day) tray=lerp(haze*0.125*ray.y,0.86,0.38)-0.12*shadow-lip*(0.13-0.08*glint);
        return float4(tray,coverage*q.border_color.a);
    }
    if(field) {
        // Match GPUI border_1 snapping (half toward zero).
        float stroke=max(1.0,ceil(dpi-0.5));
        if(depth*dpi<stroke) {
            float facing=dot(normal,float2(-0.56,-0.83));
            float3 scene=t_sprite.SampleLevel(s_sprite,uv,0).rgb;
            float glintStrength=kind==11 ? 0.16 : 0.08;
            float shine=0.19+0.048*facing+glintStrength*glint;
            if(day && kind==10) {
                // Recessed lip: the upper wall is shaded, the lower one catches light.
                float3 lip=lerp(scene,float3(0.34,0.42,0.52),0.28+0.12*facing);
                return float4(lip+glintStrength*glint,coverage*q.border_color.a);
            }
            if(day) return float4(scene*ray.y*(0.74+0.05*facing+glintStrength*glint),coverage*q.border_color.a);
            return float4(lerp(scene*ray.y,1.0,shine),coverage*q.border_color.a);
        }
        // Gaussian approximation over the pre-text snapshot. Each axis uses
        // a 9 logical pixel radius at every DPI.
        float2 texSize=float2(w,h);
        float2 hi=max(0.5,end-origin-0.5)/texSize;
        float3 frost=0;
        [unroll] for(int y=-3;y<=3;++y) {
            float wy=frost_weight(y);
            [unroll] for(int x=-3;x<=3;++x) {
                float wx=frost_weight(x);
                float2 tap=uv+float2(x,y)*3.0*dpi/texSize;
                frost+=wx*wy*t_sprite.SampleLevel(s_sprite,clamp(tap,0.5/texSize,hi),0).rgb;
            }
        }
        // Dev's neutral background and field measured 27 and 18 in UNORM8.
        // Preserve the gap in shadows and the transmission ratio on bright waves.
        frost/=1024.0;
        if(day && kind==10) {
            float3 ice=lerp(frost,float3(0.975,0.988,1.0),0.64);
            float inner=max(depth-stroke/dpi,0.0);
            float shadeTop=1.0-smoothstep(0.0,3.5,inner);
            float bounce=1.0-smoothstep(0.0,1.8,inner);
            ice-=float3(0.065,0.055,0.042)*saturate(-normal.y)*shadeTop;
            ice=lerp(ice,1.0,saturate(normal.y)*bounce*0.92);
            return float4(ice,coverage*q.border_color.a);
        }
        float3 shade=min(max(frost-9.0/255.0,0.0),frost*(18.0/27.0));
        if(day) shade=lerp(frost,1.0,0.62);
        return float4(shade*ray.y,coverage*q.border_color.a);
    }
    float4 backdrop=t_sprite.SampleLevel(s_sprite,uv,lod);
    float3 color=backdrop.rgb*ray.y;
    if(kind==9) {
        float top=pos.y/dpi-q.bounds.origin.y/dpi;
        float bottom=extent.y-top;
        float sheen=1.0-smoothstep(0.0,extent.y*0.65,top);
        float upperLip=saturate(1.3-top);
        float lowerLip=1.0-smoothstep(0.0,1.5,bottom);
        float tint=0.44+0.06*sheen;
        color=lerp(color,3.0/255.0,tint);
        color+=0.022*sheen+0.12*lowerLip+0.06*upperLip;
        if(day) color=lerp(backdrop.rgb*ray.y,1.0,tint)+0.025*sheen-0.10*lowerLip+0.06*upperLip;
        color+=0.08*glint*max(upperLip,lowerLip);
        return float4(color,coverage*q.border_color.a);
    }
    if(kind==5) {
        // Keep the wallpaper transmission and roll off bright covers and text.
        float peak=max(color.r,max(color.g,color.b));
        float transmission=0.82/(1.0+1.65*max(peak-0.11,0.0));
        color=day ? lerp(color,1.0,0.64) : lerp(float3(12,12,12)/255.0,color,transmission);
    }
    // Component already draws the popup outline. Leave only a directional
    // reflection on its inner edge instead of stacking a second button rim.
    if(kind==6) {
        float neutral=day ? 0.98 : 21.0/255.0;
        color=lerp(color,neutral.xxx,178.0/255.0);
        float edge=saturate(1.25-depth*dpi);
        float facing=dot(normal,float2(-0.56,-0.83));
        color=lerp(color,1.0,edge*saturate(facing)*(day ? 0.34 : 0.10));
        if(day) color*=1.0-0.06*edge*saturate(-facing);
        float opacity=q.background.solid.h!=0.296875 ? saturate(q.background.solid.a*255.0/178.0) : q.border_color.a;
        return float4(color,coverage*opacity);
    }
    float strength=kind==1 ? 1.14 : 1.0;
    float d=max(0.0,depth)/strength;
    float intensity=d<0.8 ? lerp(0.2,1.0,d/0.8) : d<1.7 ? lerp(1.0,0.22,(d-0.8)/0.9) : 0.22*saturate((3.0-d)/1.3);
    float lightDir=dot(normal,float2(-0.56,-0.83));
    float light=pow(abs(lightDir),5.0)*(lightDir>0 ? 105.0 : 65.0);
    float2 cursor=float2(q.background.solid.s,q.background.solid.l)*(extent+64.0)-32.0;
    float2 rimPoint=p+extent*0.5+normal*depth;
    float proximity=0;
    if(all(cursor>-32.0) && all(cursor<extent+32.0))
        proximity=saturate(1.0-length(cursor-rimPoint)/110.0)*60.0;
    float reflected=(float)((batch_pad.x >> (normal.x<0 ? 8 : 16)) & 255u)/255.0;
    if(day) {
        // Reduce uniform lens darkening. Keep the contact shade inside the rim.
        if(crystal) color=lerp(backdrop.rgb,color,0.20);
        float lit=saturate(lightDir);
        float lower=saturate(-lightDir);
        float contact=lower*(1.0-smoothstep(0.0,2.5,d));
        float3 cool=float3(0.27,0.36,0.48);
        color=lerp(color,cool,0.13*contact+intensity*(0.07+0.17*lower));
        float gleam=0.68*lit+0.14*reflected*abs(normal.x)+proximity/100.0;
        color=lerp(color,1.0,saturate(intensity*gleam));
    } else {
        color=lerp(color,float3(0.84,0.84,0.84),reflected*abs(normal.x)*intensity*0.12);
        color=lerp(color,1.0,intensity*(light+proximity+9.0)*strength/255.0);
    }
    return float4(color,coverage*q.border_color.a);
}
